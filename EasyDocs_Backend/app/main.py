import hmac
import os
import mimetypes
import smtplib
from email.message import EmailMessage
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional
from urllib.parse import quote

from bson import ObjectId
from fastapi import (
    FastAPI, Depends, HTTPException, UploadFile,
    File, Form,Header
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from passlib.context import CryptContext
from pymongo import MongoClient, ASCENDING, DESCENDING
from pydantic import BaseModel, EmailStr, Field
from dotenv import load_dotenv
from vercel import blob


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent

MONGO_URI = os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27017")
MONGO_DB_NAME = os.getenv("MONGODB_DB", "easydocs_db")

JWT_SECRET = os.getenv(
    "JWT_SECRET",
    "change-this-secret-before-deployment"
)

JWT_ALGORITHM = "HS256"
ACCESS_MINUTES = int(os.getenv("ACCESS_TOKEN_MINUTES", "30"))
REFRESH_DAYS = int(os.getenv("REFRESH_TOKEN_DAYS", "7"))

client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000,
    tz_aware=True
)

db = client[MONGO_DB_NAME]

users = db.users
families = db.families
memberships = db.family_members
invitations = db.family_invitations
documents = db.documents
user_settings = db.user_settings
notifications = db.notifications
permissions = db.document_permissions
document_requests = db.document_requests

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

app = FastAPI(
    title="EasyDocs API",
    version="1.0.0",
    description="EasyDocs backend built with Python, FastAPI and MongoDB"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173"
        ).split(",")
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bearer = HTTPBearer(auto_error=False)


# --------------------------------------------------
# COMMON HELPERS
# --------------------------------------------------

def now():
    return datetime.now(timezone.utc)


def oid(value):
    if not ObjectId.is_valid(str(value)):
        raise HTTPException(
            status_code=404,
            detail="Resource not found."
        )

    return ObjectId(str(value))


def public_user(user):
    return {
        "id": str(user["_id"]),
        "username": user.get("username", ""),
        "first_name": user.get("first_name", ""),
        "last_name": user.get("last_name", ""),
        "email": user["email"],
        "mobile_number": user.get("mobile_number", ""),
        "preferred_language": user.get("preferred_language", "en")
    }


def create_token(user_id, token_type, expires):
    payload = {
        "sub": str(user_id),
        "type": token_type,
        "exp": now() + expires
    }

    return jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )


def token_pair(user):
    return {
        "refresh": create_token(
            user["_id"],
            "refresh",
            timedelta(days=REFRESH_DAYS)
        ),
        "access": create_token(
            user["_id"],
            "access",
            timedelta(minutes=ACCESS_MINUTES)
        ),
        "user": public_user(user)
    }


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer)
):
    if not credentials:
        raise HTTPException(
            status_code=401,
            detail="Authentication required."
        )

    try:
        payload = jwt.decode(
            credentials.credentials,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM]
        )

        if payload.get("type") != "access":
            raise HTTPException(
                status_code=401,
                detail="Invalid access token."
            )

        user_id = oid(payload.get("sub"))

    except (JWTError, HTTPException):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired access token."
        )

    user = users.find_one({
        "_id": user_id,
        "is_active": True
    })

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User account not found or inactive."
        )

    return user


def member_doc(family_id, user_id):
    return memberships.find_one({
        "family_id": family_id,
        "user_id": user_id
    })


def make_notification(
    recipient_id,
    kind,
    message,
    sender_id=None,
    family_id=None,
    document_id=None,
    invitation_id=None,
    reminder_days=None
):
    notification = {
        "recipient_id": recipient_id,
        "notification_type": kind,
        "message": message,
        "sender_id": sender_id,
        "family_id": family_id,
        "document_id": document_id,
        "invitation_id": invitation_id,
        "is_read": False,
        "created_at": now()
    }

    if reminder_days is not None:
        notification["reminder_days"] = reminder_days

    notifications.insert_one(notification)


def notification_json(item):
    sender = (
        users.find_one({"_id": item.get("sender_id")})
        if item.get("sender_id")
        else None
    )

    return {
        "id": str(item["_id"]),
        "notification_type": item["notification_type"],
        "message": item["message"],
        "sender": (
            str(item.get("sender_id"))
            if item.get("sender_id")
            else None
        ),
        "sender_name": (
            sender.get("first_name") or sender.get("username")
            if sender
            else "EasyDocs"
        ),
        "family": (
            str(item.get("family_id"))
            if item.get("family_id")
            else None
        ),
        "document": (
            str(item.get("document_id"))
            if item.get("document_id")
            else None
        ),
        "invitation": (
            str(item.get("invitation_id"))
            if item.get("invitation_id")
            else None
        ),
        "is_read": item["is_read"],
        "created_at": item["created_at"].isoformat(),
        "reminder_days": item.get("reminder_days")
    }


def document_json(doc):
    return {
        "id": str(doc["_id"]),
        "title": doc["title"],
        "category": doc.get("category", "other"),
        "visibility": doc.get("visibility", "private"),
        "original_filename": doc["original_filename"],
        "file_size": doc["file_size"],
        "uploaded_at": doc["uploaded_at"].isoformat(),
        "expiry_date": (
            doc.get("expiry_date").isoformat()
            if doc.get("expiry_date")
            else None
        )
    }


def family_json(family, membership):
    return {
        "id": str(family["_id"]),
        "name": family["name"],
        "role": membership["role"],
        "joined_at": membership["joined_at"].isoformat()
    }


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class RegisterBody(BaseModel):
    username: str
    first_name: str = ""
    last_name: str = ""
    email: EmailStr
    mobile_number: str
    password: str = Field(min_length=8)
    confirm_password: str
    preferred_language: str = "en"


class LoginBody(BaseModel):
    identifier: str
    password: str


class RefreshBody(BaseModel):
    refresh: str


class FamilyBody(BaseModel):
    name: str = Field(min_length=1, max_length=150)


class InviteBody(BaseModel):
    family: str
    invited_email: EmailStr

class DocumentRequestBody(BaseModel):
    family_id: str
    recipient_id: str
    document_name: str = Field(min_length=1, max_length=150)
    message: str = Field(default="", max_length=500)

class ShareDocumentBody(BaseModel):
    family_id: str
    member_ids: list[str]

class UserSettingsBody(BaseModel):
    reminder_interval: str = "30"
    reminder_channel: str = "in-app"

class UpdateProfileBody(BaseModel):
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(default="", max_length=100)
    email: EmailStr
    mobile_number: str = Field(default="", max_length=15)

class ChangePasswordBody(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)
    confirm_password: str

# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/api/health/")
def health():
    try:
        client.admin.command("ping")
        mongo_status = "connected"
    except Exception:
        mongo_status = "disconnected"

    return {
        "success": True,
        "message": "Welcome to EasyDocs API!",
        "status": "Backend is running",
        "database": mongo_status
    }


# --------------------------------------------------
# AUTHENTICATION
# --------------------------------------------------

@app.post("/api/register/", status_code=201)
def register(body: RegisterBody):

    if body.password != body.confirm_password:
        raise HTTPException(
            400,
            detail={"confirm_password": "Passwords do not match."}
        )

    email = str(body.email).lower()

    if users.find_one({
        "$or": [
            {"email": email},
            {"mobile_number": body.mobile_number}
        ]
    }):
        raise HTTPException(
            400,
            detail={
                "message": "Email or mobile number is already registered."
            }
        )

    user = {
        "username": body.username,
        "first_name": body.first_name,
        "last_name": body.last_name,
        "email": email,
        "mobile_number": body.mobile_number,
        "preferred_language": body.preferred_language,
        "password_hash": pwd_context.hash(body.password),
        "is_active": True,
        "created_at": now()
    }

    result = users.insert_one(user)
    user["_id"] = result.inserted_id

    return {
        "success": True,
        "message": "Registration successful!",
        "user": public_user(user)
    }


@app.post("/api/login/")
def login(body: LoginBody):

    identifier = body.identifier.strip()

    user = users.find_one({
        "$or": [
            {"email": identifier.lower()},
            {"mobile_number": identifier}
        ]
    })

    # Check whether the email or mobile number is registered.
    if not user:
        raise HTTPException(
            status_code=404,
            detail={
                "message": "This email or mobile number is not registered. Please register first."
            }
        )

    # Check whether the account is active.
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Your account is inactive. Please contact support."
            }
        )

    # Check password.
    if not pwd_context.verify(
        body.password,
        user["password_hash"]
    ):
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Incorrect password. Please try again."
            }
        )

    return {
        "success": True,
        "message": "Login successful!",
        "data": token_pair(user)
    }

@app.post("/api/token/refresh/")
def refresh_token(body: RefreshBody):

    try:
        payload = jwt.decode(
            body.refresh,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM]
        )

        if payload.get("type") != "refresh":
            raise HTTPException(
                401,
                detail="Invalid refresh token."
            )

        user = users.find_one({
            "_id": oid(payload["sub"]),
            "is_active": True
        })

    except (JWTError, KeyError, HTTPException):
        raise HTTPException(
            401,
            detail="Refresh token expired. Please login again."
        )

    if not user:
        raise HTTPException(
            401,
            detail="User not found."
        )

    return {
        "access": create_token(
            user["_id"],
            "access",
            timedelta(minutes=ACCESS_MINUTES)
        )
    }


@app.get("/api/profile/")
def profile(user=Depends(get_current_user)):
    return {
        "success": True,
        "message": "Profile fetched successfully!",
        "user": public_user(user)
    }

@app.put("/api/profile/")
def update_profile(
    data: UpdateProfileBody,
    user=Depends(get_current_user)
):
    email = data.email.strip().lower()

    existing_user = users.find_one({
        "email": email,
        "_id": {"$ne": user["_id"]}
    })

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email is already registered"
        )

    users.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "first_name": data.first_name.strip(),
                "last_name": data.last_name.strip(),
                "email": email,
                "mobile_number": data.mobile_number.strip()
            }
        }
    )

    updated_user = users.find_one({"_id": user["_id"]})

    return {
        "success": True,
        "message": "Profile updated successfully!",
        "user": public_user(updated_user)
    }

@app.put("/api/change-password/")
def change_password(
    data: ChangePasswordBody,
    user=Depends(get_current_user)
):
    if not pwd_context.verify(
        data.current_password,
        user["password_hash"]
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect."
        )

    if data.new_password != data.confirm_password:
        raise HTTPException(
            status_code=400,
            detail="New passwords do not match."
        )

    if data.current_password == data.new_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different from current password."
        )

    users.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "password_hash": pwd_context.hash(data.new_password),
                "password_changed_at": now()
            }
        }
    )

    return {
        "success": True,
        "message": "Password changed successfully!"
    }

@app.get("/api/settings/")
def get_user_settings(user=Depends(get_current_user)):
    settings = user_settings.find_one({"user_id": str(user["_id"])})

    if not settings:
        return {
            "success": True,
            "settings": {
                "reminder_interval": "30",
                "reminder_channel": "in-app"
            }
        }

    return {
        "success": True,
        "settings": {
            "reminder_interval": settings.get("reminder_interval", "30"),
            "reminder_channel": settings.get("reminder_channel", "in-app")
        }
    }

@app.put("/api/settings/")
def update_user_settings(
    data: UserSettingsBody,
    user=Depends(get_current_user)
):
    if data.reminder_interval not in ["7", "30", "60"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid reminder interval"
        )

    if data.reminder_channel not in ["in-app", "email", "both"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid reminder channel"
        )

    user_settings.update_one(
        {"user_id": str(user["_id"])},
        {
            "$set": {
                "reminder_interval": data.reminder_interval,
                "reminder_channel": data.reminder_channel,
                "updated_at": now()
            }
        },
        upsert=True
    )

    return {
        "success": True,
        "message": "Settings saved successfully!"
    }
# --------------------------------------------------
# FAMILY MANAGEMENT
# --------------------------------------------------

@app.post("/api/families/create/", status_code=201)
def create_family(
    body: FamilyBody,
    user=Depends(get_current_user)
):

    family = {
        "name": body.name.strip(),
        "owner_id": user["_id"],
        "created_at": now()
    }

    fid = families.insert_one(family).inserted_id

    memberships.insert_one({
        "family_id": fid,
        "user_id": user["_id"],
        "role": "OWNER",
        "joined_at": now()
    })

    return {
        "success": True,
        "message": "Family created successfully!",
        "family": {
            "id": str(fid),
            "name": body.name,
            "owner": user["username"]
        }
    }


@app.get("/api/families/")
def my_families(user=Depends(get_current_user)):

    result = []

    for membership in memberships.find({
        "user_id": user["_id"]
    }):
        family = families.find_one({
            "_id": membership["family_id"]
        })

        if family:
            result.append(
                family_json(family, membership)
            )

    return {
        "success": True,
        "families": result
    }


@app.get("/api/families/{family_id}/members/")
def family_members(
    family_id: str,
    user=Depends(get_current_user)
):

    fid = oid(family_id)

    if not member_doc(fid, user["_id"]):
        raise HTTPException(
            403,
            detail="You do not have access to this family."
        )

    result = []

    for membership in memberships.find({
        "family_id": fid
    }):
        person = users.find_one({
            "_id": membership["user_id"]
        })

        if person:
            result.append({
                **public_user(person),
                "role": membership["role"],
                "joined_at": membership["joined_at"].isoformat()
            })

    return {
        "success": True,
        "members": result
    }

def remove_family_access(fid, user_id):
    """Remove a member and all sharing to and from them in this family."""
    memberships.delete_one({"family_id": fid, "user_id": user_id})

    sharing = {
        "family_id": fid,
        "$or": [{"user_id": user_id}, {"granted_by": user_id}]
    }
    document_ids = permissions.distinct("document_id", sharing)
    permissions.delete_many(sharing)

    for did in document_ids:
        if not permissions.find_one({"document_id": did}):
            documents.update_one({"_id": did}, {"$set": {"visibility": "private"}})

    document_requests.update_many(
        {
            "family_id": fid,
            "status": "PENDING",
            "$or": [{"requester_id": user_id}, {"recipient_id": user_id}]
        },
        {"$set": {"status": "CANCELLED"}}
    )


@app.delete("/api/families/{family_id}/members/{member_id}/")
def remove_family_member(
    family_id: str,
    member_id: str,
    user=Depends(get_current_user)
):
    fid = oid(family_id)
    uid = oid(member_id)

    if not families.find_one({"_id": fid, "owner_id": user["_id"]}):
        raise HTTPException(403, detail="Only the family owner can remove members.")

    if uid == user["_id"]:
        raise HTTPException(400, detail="The owner cannot be removed.")

    if not member_doc(fid, uid):
        raise HTTPException(404, detail="This person is not a member of the family.")

    remove_family_access(fid, uid)

    return {"success": True, "message": "Member removed."}


@app.delete("/api/families/{family_id}/leave/")
def leave_family(
    family_id: str,
    user=Depends(get_current_user)
):
    fid = oid(family_id)

    membership = member_doc(fid, user["_id"])

    if not membership:
        raise HTTPException(
            404,
            detail="You are not a member of this family."
        )

    if membership["role"] == "OWNER":
        raise HTTPException(
            400,
            detail="Family owners cannot leave. Transfer ownership first."
        )

    remove_family_access(fid, user["_id"])

    return {
        "success": True,
        "message": "You have left the family successfully."
    }

@app.put("/api/families/{family_id}/transfer-ownership/")
def transfer_family_ownership(
    family_id: str,
    body: dict,
    user=Depends(get_current_user)
):
    fid = oid(family_id)

    new_owner_id = oid(body.get("new_owner_id"))

    family = families.find_one({
        "_id": fid,
        "owner_id": user["_id"]
    })

    if not family:
        raise HTTPException(
            403,
            detail="Only the family owner can transfer ownership."
        )

    new_owner_membership = member_doc(
        fid,
        new_owner_id
    )

    if not new_owner_membership:
        raise HTTPException(
            400,
            detail="The selected user is not a member of this family."
        )

    if new_owner_id == user["_id"]:
        raise HTTPException(
            400,
            detail="You are already the family owner."
        )

    memberships.update_one(
        {
            "family_id": fid,
            "user_id": user["_id"]
        },
        {
            "$set": {"role": "MEMBER"}
        }
    )

    memberships.update_one(
        {
            "family_id": fid,
            "user_id": new_owner_id
        },
        {
            "$set": {"role": "OWNER"}
        }
    )

    families.update_one(
        {"_id": fid},
        {
            "$set": {
                "owner_id": new_owner_id
            }
        }
    )

    return {
        "success": True,
        "message": "Family ownership transferred successfully."
    }

@app.post("/api/families/invite/", status_code=201)
def invite(
    body: InviteBody,
    user=Depends(get_current_user)
):

    fid = oid(body.family)

    family = families.find_one({"_id": fid})
    role = member_doc(fid, user["_id"])

    if (
        not family
        or not role
        or role["role"] not in ("OWNER", "ADMIN")
    ):
        raise HTTPException(
            403,
            detail="You do not have permission to invite members to this family."
        )

    email = str(body.invited_email).lower()
    target = users.find_one({"email": email})

    if target and member_doc(fid, target["_id"]):
        raise HTTPException(
            400,
            detail="This user is already a member of the family."
        )

    if invitations.find_one({
        "family_id": fid,
        "invited_email": email,
        "status": "PENDING",
        "expires_at": {"$gt": now()}
    }):
        raise HTTPException(
            400,
            detail="An active invitation already exists for this email."
        )

    invitation = {
        "family_id": fid,
        "invited_email": email,
        "invited_by": user["_id"],
        "status": "PENDING",
        "created_at": now(),
        "expires_at": now() + timedelta(days=7),
        "accepted_at": None
    }

    iid = invitations.insert_one(invitation).inserted_id

    if target:
        make_notification(
            target["_id"],
            "FAMILY_INVITATION",
            f'{user.get("first_name") or user["username"]} invited you to join {family["name"]}.',
            user["_id"],
            fid,
            invitation_id=iid
        )

    return {
        "success": True,
        "message": "Family invitation created successfully!",
        "invitation": {
            "id": str(iid),
            "family": family["name"],
            "invited_email": email,
            "status": "PENDING",
            "expires_at": invitation["expires_at"].isoformat(),
            "notification_created": bool(target)
        }
    }


@app.get("/api/families/invitations/")
def pending_invitations(user=Depends(get_current_user)):

    items = invitations.find({
        "invited_email": user["email"].lower(),
        "status": "PENDING",
        "expires_at": {"$gt": now()}
    }).sort("created_at", DESCENDING)

    result = []

    for inv in items:
        fam = families.find_one({
            "_id": inv["family_id"]
        })

        sender = users.find_one({
            "_id": inv["invited_by"]
        })

        result.append({
            "id": str(inv["_id"]),
            "family_id": str(inv["family_id"]),
            "family_name": fam["name"] if fam else "",
            "invited_by": (
                sender.get("first_name") or sender.get("username")
                if sender
                else "EasyDocs"
            ),
            "invited_email": inv["invited_email"],
            "status": inv["status"],
            "expires_at": inv["expires_at"].isoformat()
        })

    return {
        "success": True,
        "invitations": result
    }


def process_invitation(invitation_id, user, accept):

    iid = oid(invitation_id)

    inv = invitations.find_one({"_id": iid})

    if not inv:
        raise HTTPException(
            404,
            detail="Invitation not found."
        )

    if inv["invited_email"].lower() != user["email"].lower():
        raise HTTPException(
            403,
            detail="This invitation belongs to a different email address."
        )

    if inv["status"] != "PENDING":
        raise HTTPException(
            400,
            detail="This invitation is no longer pending."
        )

    if inv["expires_at"] <= now():
        invitations.update_one(
            {"_id": iid},
            {"$set": {"status": "EXPIRED"}}
        )

        raise HTTPException(
            400,
            detail="This invitation has expired."
        )

    family = families.find_one({
        "_id": inv["family_id"]
    })

    if not family:
        raise HTTPException(
            404,
            detail="Family not found."
        )

    if accept:

        memberships.update_one(
            {
                "family_id": inv["family_id"],
                "user_id": user["_id"]
            },
            {
                "$setOnInsert": {
                    "role": "MEMBER",
                    "joined_at": now()
                }
            },
            upsert=True
        )

        invitations.update_one(
            {"_id": iid},
            {
                "$set": {
                    "status": "ACCEPTED",
                    "accepted_at": now()
                }
            }
        )

        make_notification(
            inv["invited_by"],
            "INVITATION_ACCEPTED",
            f'{user.get("first_name") or user["username"]} accepted your invitation to join {family["name"]}.',
            user["_id"],
            inv["family_id"],
            invitation_id=iid
        )

        return {
            "success": True,
            "message": "You have joined the family successfully!",
            "family": {
                "id": str(family["_id"]),
                "name": family["name"],
                "role": "MEMBER"
            }
        }

    invitations.update_one(
        {"_id": iid},
        {"$set": {"status": "DECLINED"}}
    )

    make_notification(
        inv["invited_by"],
        "INVITATION_DECLINED",
        f'{user.get("first_name") or user["username"]} declined your invitation to join {family["name"]}.',
        user["_id"],
        inv["family_id"],
        invitation_id=iid
    )

    return {
        "success": True,
        "message": "Family invitation declined successfully."
    }


@app.post("/api/families/invitations/{invitation_id}/accept/")
def accept_invitation(
    invitation_id: str,
    user=Depends(get_current_user)
):
    return process_invitation(
        invitation_id,
        user,
        True
    )


@app.post("/api/families/invitations/{invitation_id}/decline/")
def decline_invitation(
    invitation_id: str,
    user=Depends(get_current_user)
):
    return process_invitation(
        invitation_id,
        user,
        False
    )

@app.post("/api/document-requests/", status_code=201)
def create_document_request(
    body: DocumentRequestBody,
    user=Depends(get_current_user)
):
    fid = oid(body.family_id)
    recipient_id = oid(body.recipient_id)

    family = families.find_one({"_id": fid})

    if not family:
        raise HTTPException(
            404,
            detail="Family not found."
        )

    if not member_doc(fid, user["_id"]):
        raise HTTPException(
            403,
            detail="You are not a member of this family."
        )

    if not member_doc(fid, recipient_id):
        raise HTTPException(
            400,
            detail="The selected person is not a member of this family."
        )

    if recipient_id == user["_id"]:
        raise HTTPException(
            400,
            detail="You cannot request a document from yourself."
        )

    recipient = users.find_one({"_id": recipient_id})

    if not recipient:
        raise HTTPException(
            404,
            detail="Recipient not found."
        )

    request = {
        "family_id": fid,
        "requester_id": user["_id"],
        "recipient_id": recipient_id,
        "document_name": body.document_name.strip(),
        "message": body.message.strip(),
        "status": "PENDING",
        "document_id": None,
        "created_at": now(),
        "submitted_at": None
    }

    request_id = document_requests.insert_one(
        request
    ).inserted_id

    requester_name = (
        user.get("first_name") or user["username"]
    )

    make_notification(
        recipient_id,
        "DOCUMENT_REQUEST",
        f'{requester_name} requested your {body.document_name} document in {family["name"]}.',
        user["_id"],
        fid
    )

    return {
        "success": True,
        "message": "Document request sent successfully!",
        "request": {
            "id": str(request_id),
            "family_id": str(fid),
            "recipient_id": str(recipient_id),
            "document_name": body.document_name,
            "message": body.message,
            "status": "PENDING",
            "created_at": request["created_at"].isoformat()
        }
    }

@app.get("/api/document-requests/received/")
def received_document_requests(
    user=Depends(get_current_user)
):
    requests = document_requests.find({
        "recipient_id": user["_id"]
    }).sort("created_at", DESCENDING)

    result = []

    for request in requests:
        requester = users.find_one({
            "_id": request["requester_id"]
        })

        family = families.find_one({
            "_id": request["family_id"]
        })

        result.append({
            "id": str(request["_id"]),
            "family_id": str(request["family_id"]),
            "family_name": family["name"] if family else "",
            "requester_id": str(request["requester_id"]),
            "requester_name": (
                requester.get("first_name") or requester["username"]
                if requester else "Unknown"
            ),
            "document_name": request["document_name"],
            "message": request["message"],
            "status": request["status"],
            "created_at": request["created_at"].isoformat()
        })

    return {
        "success": True,
        "requests": result
    }

@app.get("/api/document-requests/sent/")
def sent_document_requests(
    user=Depends(get_current_user)
):
    requests = document_requests.find({
        "requester_id": user["_id"]
    }).sort("created_at", DESCENDING)

    result = []

    for request in requests:
        recipient = users.find_one({
            "_id": request["recipient_id"]
        })

        family = families.find_one({
            "_id": request["family_id"]
        })

        result.append({
            "id": str(request["_id"]),
            "family_id": str(request["family_id"]),
            "family_name": family["name"] if family else "",
            "recipient_id": str(request["recipient_id"]),
            "recipient_name": (
                recipient.get("first_name") or recipient["username"]
                if recipient else "Unknown"
            ),
            "document_name": request["document_name"],
            "message": request["message"],
            "status": request["status"],
            "document_id": (
                str(request["document_id"])
                if request.get("document_id")
                else None
            ),
            "created_at": request["created_at"].isoformat(),
            "submitted_at": (
                request["submitted_at"].isoformat()
                if request.get("submitted_at")
                else None
            )
        })

    return {
        "success": True,
        "requests": result
    }

# --------------------------------------------------
# DOCUMENT PERMISSIONS
# --------------------------------------------------

def can_access_document(doc, user_id):

    if doc["owner_id"] == user_id:
        return True

    return permissions.find_one({
        "document_id": doc["_id"],
        "user_id": user_id
    }) is not None



def get_document_or_404(document_id, user):

    doc = documents.find_one({
        "_id": oid(document_id),
        "is_deleted": {"$ne": True}
    })

    if not doc or not can_access_document(doc, user["_id"]):
        raise HTTPException(
            404,
            detail="Document not found."
        )

    if not doc.get("blob_pathname"):
        raise HTTPException(
            404,
            detail="Document is not available in cloud storage."
        )

    return doc


# --------------------------------------------------
# DOCUMENT UPLOAD
# --------------------------------------------------

@app.post("/api/documents/", status_code=201)
async def upload_document(
    title: str = Form(...),
    category: str = Form("other"),
    visibility: str = Form("private"),
    family_id: Optional[str] = Form(None),
    shared_with: Optional[list[str]] = Form(None),
    expiry_date: Optional[str] = Form(None),
    file: UploadFile = File(...),
    user=Depends(get_current_user)
):

    ext = Path(file.filename or "").suffix.lower()

    if ext not in {".pdf", ".jpg", ".jpeg", ".png"}:
        raise HTTPException(
            400,
            detail="Only PDF, JPG, JPEG and PNG files are allowed."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            400,
            detail="Please select a file to upload."
        )

    if len(content) > 4 * 1024 * 1024:
        raise HTTPException(
            400,
            detail="File size cannot exceed 4 MB."
        )

    if visibility not in ("private", "shared"):
        raise HTTPException(
            400,
            detail="Invalid document visibility."
        )

    selected = []
    fid = None

    if visibility == "private" and (family_id or shared_with):
        raise HTTPException(
            400,
            detail="Private documents cannot have family sharing permissions."
        )

    if visibility == "shared":

        if not family_id or not shared_with:
            raise HTTPException(
                400,
                detail="Please select a family and at least one family member."
            )

        fid = oid(family_id)

        if not member_doc(fid, user["_id"]):
            raise HTTPException(
                403,
                detail="You are not a member of this family."
            )

        try:
            selected = [
                oid(x.strip())
                for raw in shared_with
                for x in raw.split(",")
                if x.strip()
            ]

        except Exception:
            raise HTTPException(
                400,
                detail="Invalid family member selection."
            )

        if not selected or len(selected) != len(set(selected)):
            raise HTTPException(
                400,
                detail="Select unique family members."
            )

        valid = {
            m["user_id"]
            for m in memberships.find({
                "family_id": fid,
                "user_id": {"$in": selected}
            })
        }

        if valid != set(selected) or user["_id"] in selected:
            raise HTTPException(
                400,
                detail="One or more selected users are invalid."
            )

    # Validate expiry date.
    exp = None

    if expiry_date:
        try:
            exp = datetime.fromisoformat(
                expiry_date.replace("Z", "+00:00")
            )

        except ValueError:
            raise HTTPException(
                400,
                detail="Invalid expiry date."
            )

        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)

    # Prepare unique private Blob pathname.
    safe_name = f"{str(ObjectId())}{ext}"

    blob_pathname = (
        f"documents/{user['_id']}/{safe_name}"
    )

    content_type = (
        mimetypes.guess_type(file.filename or safe_name)[0]
        or "application/octet-stream"
    )

    # Upload to private Vercel Blob.
    try:
        uploaded = await blob.put_blob(
            blob_pathname,
            content,
            access="private",
            content_type=content_type
        )

    except Exception as e:
        print("REPLACEMENT BLOB UPLOAD ERROR:", repr(e))
        raise HTTPException(
            502,
            detail="Document upload failed. Please try again."
        )

    # Save metadata in MongoDB.
    doc = {
        "owner_id": user["_id"],
        "title": title,
        "category": category,
        "visibility": visibility,
        "family_id": fid,
        "original_filename": file.filename or safe_name,
        "blob_pathname": uploaded.pathname,
        "file_size": len(content),
        "uploaded_at": now(),
        "expiry_date": exp
    }

    try:
        did = documents.insert_one(doc).inserted_id

    except Exception:
        # Avoid leaving an unreferenced Blob if MongoDB insert fails.
        try:
            await blob.delete_blob(uploaded.pathname)
        except Exception:
            pass

        raise HTTPException(
            500,
            detail="Document details could not be saved."
        )

    # Preserve family-sharing permissions and notifications.
    for uid in selected:

        permissions.insert_one({
            "document_id": did,
            "family_id": fid,
            "user_id": uid,
            "granted_by": user["_id"],
            "granted_at": now()
        })

        make_notification(
            uid,
            "DOCUMENT_SHARED",
            f'{user.get("first_name") or user["username"]} shared "{title}" with you.',
            user["_id"],
            fid,
            did
        )

    return document_json({
        **doc,
        "_id": did
    })

@app.post("/api/document-requests/{request_id}/submit/", status_code=201)
async def submit_requested_document(
    request_id: str,
    file: UploadFile = File(...),
    expiry_date: Optional[str] = Form(None),
    user=Depends(get_current_user)
):
    rid = oid(request_id)

    request = document_requests.find_one({
        "_id": rid,
        "recipient_id": user["_id"],
        "status": "PENDING"
    })

    if not request:
        raise HTTPException(
            404,
            detail="Pending document request not found."
        )

    fid = request["family_id"]
    requester_id = request["requester_id"]

    if not member_doc(fid, user["_id"]) or not member_doc(fid, requester_id):
        raise HTTPException(
            403,
            detail="Both users must be members of the family."
        )

    ext = Path(file.filename or "").suffix.lower()

    if ext not in {".pdf", ".jpg", ".jpeg", ".png"}:
        raise HTTPException(
            400,
            detail="Only PDF, JPG, JPEG and PNG files are allowed."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            400,
            detail="Please select a file to upload."
        )

    if len(content) > 4 * 1024 * 1024:
        raise HTTPException(
            400,
            detail="File size cannot exceed 4 MB."
        )

    exp = None

    if expiry_date:
        try:
            exp = datetime.fromisoformat(
                expiry_date.replace("Z", "+00:00")
            )
        except ValueError:
            raise HTTPException(
                400,
                detail="Invalid expiry date."
            )

        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)

    safe_name = f"{str(ObjectId())}{ext}"

    blob_pathname = (
        f"documents/{user['_id']}/{safe_name}"
    )

    content_type = (
        mimetypes.guess_type(file.filename or safe_name)[0]
        or "application/octet-stream"
    )

    try:
        uploaded = await blob.put_blob(
            blob_pathname,
            content,
            access="private",
            content_type=content_type
        )
    except Exception as e:
        print("REQUEST DOCUMENT UPLOAD ERROR:", repr(e))
        raise HTTPException(
            502,
            detail="Document upload failed. Please try again."
        )

    doc = {
        "owner_id": user["_id"],
        "title": request["document_name"],
        "category": "other",
        "visibility": "shared",
        "family_id": fid,
        "original_filename": file.filename or safe_name,
        "blob_pathname": uploaded.pathname,
        "file_size": len(content),
        "uploaded_at": now(),
        "expiry_date": exp
    }

    try:
        did = documents.insert_one(doc).inserted_id

        permissions.insert_one({
            "document_id": did,
            "family_id": fid,
            "user_id": requester_id,
            "granted_by": user["_id"],
            "granted_at": now()
        })

        result = document_requests.update_one(
            {
                "_id": rid,
                "status": "PENDING"
            },
            {
                "$set": {
                    "status": "SUBMITTED",
                    "document_id": did,
                    "submitted_at": now()
                }
            }
        )

        if result.modified_count != 1:
            raise Exception("Document request status could not be updated.")

    except Exception as e:
        print("REQUEST DOCUMENT SAVE ERROR:", repr(e))

        try:
            await blob.delete_blob(uploaded.pathname)
        except Exception:
            pass

        raise HTTPException(
            500,
            detail="Requested document could not be saved."
        )

    make_notification(
        requester_id,
        "DOCUMENT_REQUEST_SUBMITTED",
        f'{user.get("first_name") or user["username"]} submitted the requested {request["document_name"]} document.',
        user["_id"],
        fid,
        did
    )

    return {
        "success": True,
        "message": "Requested document submitted successfully!",
        "document": document_json({
            **doc,
            "_id": did
        }),
        "request_status": "SUBMITTED"
    }

@app.post("/api/document-requests/{request_id}/complete/")
def complete_document_request(
    request_id: str,
    user=Depends(get_current_user)
):
    rid = oid(request_id)

    request = document_requests.find_one({
        "_id": rid,
        "requester_id": user["_id"],
        "status": "SUBMITTED"
    })

    if not request:
        raise HTTPException(
            404,
            detail="Submitted document request not found."
        )

    document_requests.update_one(
        {"_id": rid},
        {
            "$set": {
                "status": "COMPLETED",
                "completed_at": now()
            }
        }
    )

    make_notification(
        request["recipient_id"],
        "DOCUMENT_REQUEST_COMPLETED",
        f'Your submission for "{request["document_name"]}" has been marked as completed.',
        user["_id"],
        request["family_id"],
        request["document_id"]
    )

    return {
        "success": True,
        "message": "Document request marked as completed.",
        "status": "COMPLETED"
    }

@app.post("/api/document-requests/{request_id}/reject/")
def reject_document_request(
    request_id: str,
    user=Depends(get_current_user)
):
    rid = oid(request_id)

    request = document_requests.find_one({
        "_id": rid,
        "recipient_id": user["_id"],
        "status": "PENDING"
    })

    if not request:
        raise HTTPException(
            404,
            detail="Pending document request not found."
        )

    document_requests.update_one(
        {"_id": rid},
        {
            "$set": {
                "status": "REJECTED",
                "rejected_at": now()
            }
        }
    )

    make_notification(
        request["requester_id"],
        "DOCUMENT_REQUEST_REJECTED",
        f'{user.get("first_name") or user["username"]} rejected your request for "{request["document_name"]}".',
        user["_id"],
        request["family_id"]
    )

    return {
        "success": True,
        "message": "Document request rejected.",
        "status": "REJECTED"
    }

# --------------------------------------------------
# SHARE EXISTING DOCUMENT WITH FAMILY
# --------------------------------------------------

@app.post("/api/documents/{document_id}/share/")
def share_existing_document(
    document_id: str,
    body: ShareDocumentBody,
    user=Depends(get_current_user)
):
    did = oid(document_id)
    fid = oid(body.family_id)

    # Only the document owner can share it.
    doc = documents.find_one({
        "_id": did,
        "owner_id": user["_id"],
        "is_deleted": {"$ne": True}
    })

    if not doc:
        raise HTTPException(
            404,
            detail="Document not found or you are not the owner."
        )

    # Check whether the current user belongs to this family.
    if not member_doc(fid, user["_id"]):
        raise HTTPException(
            403,
            detail="You are not a member of this family."
        )

    if not body.member_ids:
        raise HTTPException(
            400,
            detail="Please select at least one family member."
        )

    try:
        selected_ids = [oid(x) for x in body.member_ids]
    except Exception:
        raise HTTPException(
            400,
            detail="Invalid family member selection."
        )

    if len(selected_ids) != len(set(selected_ids)):
        raise HTTPException(
            400,
            detail="Duplicate family members are not allowed."
        )

    if user["_id"] in selected_ids:
        raise HTTPException(
            400,
            detail="You cannot share a document with yourself."
        )

    # Verify that every selected person belongs to this family.
    valid_members = {
        m["user_id"]
        for m in memberships.find({
            "family_id": fid,
            "user_id": {"$in": selected_ids}
        })
    }

    if valid_members != set(selected_ids):
        raise HTTPException(
            400,
            detail="One or more selected users are not family members."
        )

    shared_count = 0
    already_shared = 0

    for uid in selected_ids:

        existing_permission = permissions.find_one({
    "document_id": did,
    "user_id": uid
})

        if existing_permission:
            already_shared += 1
            continue

        permissions.insert_one({
            "document_id": did,
            "family_id": fid,
            "user_id": uid,
            "granted_by": user["_id"],
            "granted_at": now()
        })

        person = users.find_one({"_id": uid})

        make_notification(
            uid,
            "DOCUMENT_SHARED",
            f'{user.get("first_name") or user["username"]} shared "{doc["title"]}" with you.',
            user["_id"],
            fid,
            did
        )

        shared_count += 1

    # Update visibility if at least one permission exists.
    if permissions.find_one({"document_id": did}):
        documents.update_one(
            {"_id": did},
            {"$set": {"visibility": "shared"}}
        )

    return {
        "success": True,
        "message": "Document sharing completed.",
        "shared_count": shared_count,
        "already_shared_count": already_shared
    }

# --------------------------------------------------
# REPLACE DOCUMENT
# --------------------------------------------------

@app.put("/api/documents/{document_id}/replace/")
async def replace_document(
    document_id: str,
    expiry_date: Optional[str] = Form(None),
    file: UploadFile = File(...),
    user=Depends(get_current_user)
):

    did = oid(document_id)

    # Only the document owner can replace the file.
    doc = documents.find_one({
        "_id": did,
        "owner_id": user["_id"],
        "is_deleted": {"$ne": True}
    })

    if not doc:
        raise HTTPException(
            404,
            detail="Document not found."
        )

    old_blob_pathname = doc.get("blob_pathname")

    if not old_blob_pathname:
        raise HTTPException(
            404,
            detail="Document is not available in cloud storage."
        )

    # Validate file extension.
    ext = Path(file.filename or "").suffix.lower()

    if ext not in {".pdf", ".jpg", ".jpeg", ".png"}:
        raise HTTPException(
            400,
            detail="Only PDF, JPG, JPEG and PNG files are allowed."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            400,
            detail="Please select a file to upload."
        )

    if len(content) > 4 * 1024 * 1024:
        raise HTTPException(
            400,
            detail="File size cannot exceed 4 MB."
        )

    # Validate the new expiry date.
    exp = None

    if expiry_date:
        try:
            exp = datetime.fromisoformat(
                expiry_date.replace("Z", "+00:00")
            )

        except ValueError:
            raise HTTPException(
                400,
                detail="Invalid expiry date."
            )

        if exp.tzinfo is None:
            exp = exp.replace(tzinfo=timezone.utc)

    # Create a new unique Blob pathname.
    safe_name = f"{str(ObjectId())}{ext}"

    new_blob_pathname = (
        f"documents/{user['_id']}/{safe_name}"
    )

    content_type = (
        mimetypes.guess_type(file.filename or safe_name)[0]
        or "application/octet-stream"
    )

    # Upload the new file first.
    try:
        uploaded = await blob.put_blob(
            new_blob_pathname,
            content,
            access="private",
            content_type=content_type
        )

    except Exception as e:
        print("REPLACEMENT BLOB UPLOAD ERROR:", repr(e))
        raise HTTPException(
            502,
            detail="Replacement upload failed. Please try again."
        )

    # Update the existing document record.
    try:
        result = documents.update_one(
            {
                "_id": did,
                "owner_id": user["_id"]
            },
            {
                "$set": {
                    "blob_pathname": uploaded.pathname,
                    "original_filename": file.filename or safe_name,
                    "file_size": len(content),
                    "uploaded_at": now(),
                    "expiry_date": exp
                }
            }
        )

    except Exception:
        # Delete the new file if MongoDB update fails.
        try:
            await blob.delete_blob(uploaded.pathname)
        except Exception:
            pass

        raise HTTPException(
            500,
            detail="Document replacement could not be completed."
        )

    if not result.matched_count:
        try:
            await blob.delete_blob(uploaded.pathname)
        except Exception:
            pass

        raise HTTPException(
            404,
            detail="Document not found."
        )

    # Delete the previous file permanently.
    try:
        await blob.delete_blob(old_blob_pathname)
    except Exception:
        # The new document is already saved.
        # A failed old-file deletion may leave an unused Blob.
        pass

    # Remove previous expiry reminders for this document.
    notifications.delete_many({
        "recipient_id": user["_id"],
        "document_id": did,
        "notification_type": "DOCUMENT_EXPIRY"
    })

    # Return the updated document.
    updated_doc = documents.find_one({
        "_id": did
    })

    return {
        "success": True,
        "message": "Document replaced successfully!",
        "document": document_json(updated_doc)
    }

# --------------------------------------------------
# DOCUMENT LISTING
# --------------------------------------------------

@app.get("/api/documents/")
def list_documents(user=Depends(get_current_user)):

    docs = documents.find({
        "owner_id": user["_id"],
        "is_deleted": {"$ne": True}
    }).sort("uploaded_at", DESCENDING)

    return {
        "success": True,
        "documents": [
            document_json(d)
            for d in docs
        ]
    }


@app.get("/api/documents/shared/")
def shared_documents(user=Depends(get_current_user)):

    ids = [
        p["document_id"]
        for p in permissions.find({
            "user_id": user["_id"]
        })
    ]

    docs = documents.find({
        "_id": {"$in": ids},
        "owner_id": {"$ne": user["_id"]},
        "is_deleted": {"$ne": True}
    })

    return [
        document_json(d)
        for d in docs
    ]

@app.get("/api/documents/shared-by-me/")
def documents_shared_by_me(user=Depends(get_current_user)):

    result = []

    docs = documents.find({
        "owner_id": user["_id"],
        "is_deleted": {"$ne": True}
    })

    for doc in docs:

        shared_permissions = list(permissions.find({
            "document_id": doc["_id"],
            "granted_by": user["_id"]
        }))

        if not shared_permissions:
            continue

        shared_with = []

        for permission in shared_permissions:

            person = users.find_one({
                "_id": permission["user_id"]
            })

            if not person:
                continue

            family = families.find_one({
                "_id": permission["family_id"]
            })

            shared_with.append({
                "user_id": str(person["_id"]),
                "name": (
                    person.get("first_name")
                    or person.get("username")
                ),
                "email": person.get("email"),
                "family_name": (
                    family.get("name") if family else None
                ),
                "granted_at": (
                    permission["granted_at"].isoformat()
                    if permission.get("granted_at")
                    else None
                )
            })

        result.append({
            **document_json(doc),
            "shared_with": shared_with
        })

    return {
        "success": True,
        "documents": result
    }

@app.delete("/api/documents/{document_id}/share/{recipient_id}/")
def revoke_document_access(
    document_id: str,
    recipient_id: str,
    user=Depends(get_current_user)
):
    did = oid(document_id)
    uid = oid(recipient_id)

    doc = documents.find_one({
        "_id": did,
        "owner_id": user["_id"],
        "is_deleted": {"$ne": True}
    })

    if not doc:
        raise HTTPException(
            404,
            detail="Document not found or you are not the owner."
        )

    permission = permissions.find_one({
        "document_id": did,
        "user_id": uid,
        "granted_by": user["_id"]
    })

    if not permission:
        raise HTTPException(
            404,
            detail="Sharing permission not found."
        )

    permissions.delete_one({
        "_id": permission["_id"]
    })

    return {
        "success": True,
        "message": "Document access revoked successfully."
    }
# --------------------------------------------------
# VIEW DOCUMENT
# --------------------------------------------------

@app.get("/api/documents/{document_id}/view/")
async def view_document(
    document_id: str,
    user=Depends(get_current_user)
):

    doc = get_document_or_404(
        document_id,
        user
    )

    try:
        result = await blob.get_blob(
            doc["blob_pathname"],
            access="private"
        )

    except Exception:
        raise HTTPException(
            502,
            detail="Unable to retrieve the document."
        )

    media_type = (
        mimetypes.guess_type(doc["original_filename"])[0]
        or "application/octet-stream"
    )

    filename = quote(
        doc["original_filename"],
        safe=""
    )

    return Response(
        content=result.body,
        media_type=media_type,
        headers={
            "Content-Disposition": (
                f"inline; filename*=UTF-8''{filename}"
            ),
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "private, no-store"
        }
    )


# --------------------------------------------------
# DOWNLOAD DOCUMENT
# --------------------------------------------------

@app.get("/api/documents/{document_id}/download/")
async def download_document(
    document_id: str,
    user=Depends(get_current_user)
):

    doc = get_document_or_404(
        document_id,
        user
    )

    try:
        result = await blob.get_blob(
            doc["blob_pathname"],
            access="private"
        )

    except Exception:
        raise HTTPException(
            502,
            detail="Unable to download the document."
        )

    filename = quote(
        doc["original_filename"],
        safe=""
    )

    return Response(
        content=result.body,
        media_type="application/octet-stream",
        headers={
            "Content-Disposition": (
                f"attachment; filename*=UTF-8''{filename}"
            ),
            "Cache-Control": "private, no-store"
        }
    )



# --------------------------------------------------
# DELETE DOCUMENT - MOVE TO RECYCLE BIN
# --------------------------------------------------

@app.delete("/api/documents/{document_id}/")
def delete_document(
    document_id: str,
    user=Depends(get_current_user)
):

    did = oid(document_id)

    # Find the document owned by the current user.
    doc = documents.find_one({
        "_id": did,
        "owner_id": user["_id"],
        "is_deleted": {"$ne": True}
    })

    if not doc:
        raise HTTPException(
            404,
            detail="Document not found."
        )

    # Move the document to the Recycle Bin.
    # Keep the Blob file and sharing permissions.
    documents.update_one(
        {
            "_id": did,
            "owner_id": user["_id"]
        },
        {
            "$set": {
                "is_deleted": True,
                "deleted_at": now()
            }
        }
    )

    # Remove expiry reminders for the deleted document.
    notifications.delete_many({
        "recipient_id": user["_id"],
        "document_id": did,
        "notification_type": "DOCUMENT_EXPIRY"
    })

    return {
        "success": True,
        "message": "Document moved to Recycle Bin successfully!"
    }



# --------------------------------------------------
# RECYCLE BIN
# --------------------------------------------------

@app.get("/api/documents/recycle-bin/")
def get_recycle_bin(user=Depends(get_current_user)):

    docs = documents.find({
        "owner_id": user["_id"],
        "is_deleted": True
    }).sort("deleted_at", DESCENDING)

    return {
        "success": True,
        "documents": [
            {
                **document_json(doc),
                "deleted_at": (
                    doc["deleted_at"].isoformat()
                    if doc.get("deleted_at")
                    else None
                )
            }
            for doc in docs
        ]
    }


# --------------------------------------------------
# RESTORE DOCUMENT
# --------------------------------------------------

@app.post("/api/documents/{document_id}/restore/")
def restore_document(
    document_id: str,
    user=Depends(get_current_user)
):

    did = oid(document_id)

    doc = documents.find_one({
        "_id": did,
        "owner_id": user["_id"],
        "is_deleted": True
    })

    if not doc:
        raise HTTPException(
            404,
            detail="Deleted document not found in Recycle Bin."
        )

    documents.update_one(
        {
            "_id": did,
            "owner_id": user["_id"]
        },
        {
            "$set": {
                "is_deleted": False
            },
            "$unset": {
                "deleted_at": ""
            }
        }
    )

    return {
        "success": True,
        "message": "Document restored successfully!"
    }


# --------------------------------------------------
# PERMANENTLY DELETE DOCUMENT
# --------------------------------------------------

@app.delete("/api/documents/{document_id}/permanent/")
async def permanently_delete_document(
    document_id: str,
    user=Depends(get_current_user)
):

    did = oid(document_id)

    doc = documents.find_one({
        "_id": did,
        "owner_id": user["_id"],
        "is_deleted": True
    })

    if not doc:
        raise HTTPException(
            404,
            detail="Deleted document not found in Recycle Bin."
        )

    blob_pathname = doc.get("blob_pathname")

    # Permanently delete the cloud file.
    if blob_pathname:
        try:
            await blob.delete_blob(blob_pathname)

        except Exception as e:
            print("PERMANENT DELETE BLOB ERROR:", repr(e))
            raise HTTPException(
                502,
                detail="Unable to permanently delete the document from cloud storage."
            )

    # Delete document metadata and related records.
    documents.delete_one({
        "_id": did,
        "owner_id": user["_id"],
        "is_deleted": True
    })

    permissions.delete_many({
        "document_id": did
    })

    notifications.delete_many({
        "document_id": did
    })

    return {
        "success": True,
        "message": "Document permanently deleted!"
    }

# --------------------------------------------------
# NOTIFICATIONS AND EXPIRY REMINDERS
# --------------------------------------------------

# Users are in India, so count days using the Indian date.
IST = timezone(timedelta(hours=5, minutes=30))


def create_expiry_reminders(user_id, today):
    """Create any expiry reminder that is due for this user's documents."""
    settings = user_settings.find_one({"user_id": str(user_id)}) or {}
    interval = int(settings.get("reminder_interval", "30"))

    # Remind at the chosen interval, then 7 days, 1 day and on expiry day.
    stages = sorted({d for d in (interval, 7, 1, 0) if d <= interval})
    created = 0

    for doc in documents.find({
        "owner_id": user_id,
        "is_deleted": {"$ne": True},
        "expiry_date": {"$ne": None}
    }):
        expiry_value = doc.get("expiry_date")
        if not expiry_value:
            continue

        days = (expiry_value.date() - today).days

        if days > interval:
            continue

        if days < 0:
            stage = -1
            message = f'"{doc["title"]}" has expired.'
        else:
            # A missed day still gets the reminder for the current stage.
            stage = next(d for d in stages if d >= days)
            if days == 0:
                message = f'"{doc["title"]}" expires today.'
            elif days == 1:
                message = f'"{doc["title"]}" expires tomorrow.'
            else:
                message = f'"{doc["title"]}" expires in {days} days.'

        exists = notifications.find_one({
            "recipient_id": user_id,
            "document_id": doc["_id"],
            "notification_type": "DOCUMENT_EXPIRY",
            "reminder_days": stage
        })

        if not exists:
            make_notification(
                user_id,
                "DOCUMENT_EXPIRY",
                message,
                document_id=doc["_id"],
                reminder_days=stage
            )
            created += 1

    return created


def send_email(to_address, subject, text):
    sender = os.getenv("SMTP_EMAIL")
    password = os.getenv("SMTP_PASSWORD")

    if not sender or not password:
        raise RuntimeError("SMTP_EMAIL or SMTP_PASSWORD is not set.")

    message = EmailMessage()
    message["From"] = sender
    message["To"] = to_address
    message["Subject"] = subject
    message.set_content(text)

    with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=10) as server:
        server.login(sender, password)
        server.send_message(message)


def send_expiry_emails():
    """Email recent reminders that have not been emailed yet."""
    sent = 0
    failed = 0

    # Only recent ones, so old reminders are not all emailed at once.
    pending = list(notifications.find({
        "notification_type": "DOCUMENT_EXPIRY",
        "email_sent": {"$ne": True},
        "created_at": {"$gte": now() - timedelta(days=2)}
    }))

    for item in pending:
        owner_id = item["recipient_id"]
        settings = user_settings.find_one({"user_id": str(owner_id)}) or {}

        if settings.get("reminder_channel") not in ("email", "both"):
            continue

        user = users.find_one({"_id": owner_id, "is_active": True})

        if not user:
            continue

        try:
            send_email(
                user["email"],
                "EasyDocs expiry reminder",
                item["message"] + "\n\nLog in to EasyDocs to check your document."
            )
        except Exception as e:
            # Left unsent, so the next run tries again.
            print("REMINDER EMAIL ERROR:", repr(e))
            failed += 1
            continue

        notifications.update_one(
            {"_id": item["_id"]},
            {"$set": {"email_sent": True}}
        )
        sent += 1

    return sent, failed


@app.get("/api/cron/expiry-reminders/")
def expiry_reminder_cron(
    authorization: Optional[str] = Header(default=None)
):
    cron_secret = os.getenv("CRON_SECRET")

    if not cron_secret or not authorization or not hmac.compare_digest(
        authorization.encode(),
        f"Bearer {cron_secret}".encode()
    ):
        raise HTTPException(status_code=401, detail="Unauthorized")

    today = now().astimezone(IST).date()

    owner_ids = documents.distinct("owner_id", {
        "is_deleted": {"$ne": True},
        "expiry_date": {"$ne": None}
    })

    created_count = sum(
        create_expiry_reminders(owner_id, today)
        for owner_id in owner_ids
    )

    email_sent_count, email_failed_count = send_expiry_emails()

    return {
        "success": True,
        "created_count": created_count,
        "email_sent_count": email_sent_count,
        "email_failed_count": email_failed_count
    }


@app.get("/api/notifications/")
def get_notifications(user=Depends(get_current_user)):

    today = now().astimezone(IST).date()

    create_expiry_reminders(user["_id"], today)

                # Check deleted documents for their 30-day warning.
    for doc in documents.find({
        "owner_id": user["_id"],
        "is_deleted": True
    }):

        deleted_at = doc.get("deleted_at")

        if not deleted_at:
            continue

        deletion_date = deleted_at.date()
        days_in_recycle_bin = (today - deletion_date).days

        # Notify the user on the 30th day.
        if days_in_recycle_bin == 30:

            exists = notifications.find_one({
                "recipient_id": user["_id"],
                "document_id": doc["_id"],
                "notification_type": "RECYCLE_BIN_WARNING"
            })

            if not exists:
                make_notification(
                    user["_id"],
                    "RECYCLE_BIN_WARNING",
                    f'"{doc["title"]}" will be permanently deleted from Recycle Bin today. Restore it now if you want to keep it.',
                    document_id=doc["_id"]
                )

    # Fetch all notifications for the current user.
    items = list(
        notifications.find({
            "recipient_id": user["_id"]
        }).sort("created_at", DESCENDING)
    )

    return {
        "success": True,
        "unread_count": sum(
            not n["is_read"]
            for n in items
        ),
        "notifications": [
            notification_json(n)
            for n in items
        ]
    }


# --------------------------------------------------
# RECYCLE BIN AUTOMATIC CLEANUP
# --------------------------------------------------

@app.get("/api/cron/recycle-bin-cleanup/")
async def recycle_bin_cleanup(
    authorization: Optional[str] = Header(default=None)
):

    cron_secret = os.getenv("CRON_SECRET")

    # Verify Vercel's Authorization Bearer token.
    expected_authorization = (
        f"Bearer {cron_secret}" if cron_secret else ""
    )

    if not cron_secret or not authorization or not hmac.compare_digest(
        authorization or "",
        expected_authorization
    ):
        raise HTTPException(
            status_code=401,
            detail="Unauthorized"
        )

    current_time = now()

    warning_cutoff = current_time - timedelta(days=30)
    deletion_cutoff = current_time - timedelta(days=31)

    # Create a warning after 30 days in Recycle Bin.
    warning_documents = list(documents.find({
        "is_deleted": True,
        "deleted_at": {"$lte": warning_cutoff}
    }))

    warning_count = 0

    for doc in warning_documents:

        exists = notifications.find_one({
            "recipient_id": doc["owner_id"],
            "document_id": doc["_id"],
            "notification_type": "RECYCLE_BIN_WARNING"
        })

        if not exists:
            make_notification(
                doc["owner_id"],
                "RECYCLE_BIN_WARNING",
                f'"{doc["title"]}" will be permanently deleted from Recycle Bin. Restore it today if you want to keep it.',
                document_id=doc["_id"]
            )

            warning_count += 1

    # Permanently delete documents after 31 days.
    expired_documents = list(documents.find({
        "is_deleted": True,
        "deleted_at": {"$lte": deletion_cutoff}
    }))

    deleted_count = 0

    for doc in expired_documents:

        blob_pathname = doc.get("blob_pathname")

        if blob_pathname:
            try:
                await blob.delete_blob(blob_pathname)

            except Exception as e:
                print("RECYCLE BIN CLEANUP ERROR:", repr(e))
                continue

        documents.delete_one({
            "_id": doc["_id"],
            "is_deleted": True
        })

        permissions.delete_many({
            "document_id": doc["_id"]
        })

        notifications.delete_many({
            "document_id": doc["_id"]
        })

        deleted_count += 1

    return {
        "success": True,
        "warning_count": warning_count,
        "deleted_count": deleted_count
    }

@app.patch("/api/notifications/{notification_id}/read/")
def mark_notification_read(
    notification_id: str,
    user=Depends(get_current_user)
):

    result = notifications.update_one(
        {
            "_id": oid(notification_id),
            "recipient_id": user["_id"]
        },
        {
            "$set": {
                "is_read": True
            }
        }
    )

    if not result.matched_count:
        raise HTTPException(
            404,
            detail="Notification not found."
        )

    return {
        "success": True,
        "message": "Notification marked as read.",
        "notification_id": notification_id,
        "is_read": True
    }


# --------------------------------------------------
# DATABASE INDEXES
# --------------------------------------------------

@app.on_event("startup")
def create_indexes():

    users.create_index(
        [("email", ASCENDING)],
        unique=True
    )

    users.create_index(
        [("mobile_number", ASCENDING)],
        unique=True
    )

    memberships.create_index(
        [
            ("family_id", ASCENDING),
            ("user_id", ASCENDING)
        ],
        unique=True
    )

    permissions.create_index(
        [
            ("document_id", ASCENDING),
            ("user_id", ASCENDING)
        ],
        unique=True
    )

    invitations.create_index(
        [
            ("invited_email", ASCENDING),
            ("status", ASCENDING)
        ]
    )