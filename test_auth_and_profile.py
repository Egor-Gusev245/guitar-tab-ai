"""
Comprehensive test suite for Registration, User Profile, and Saved Songs with Tabs.
"""

import json
import sqlite3
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
WEB_DIR = ROOT_DIR / "web"


def test_auth_and_profile():
    print("Testing Registration, User Profile and Saved Songs...")

    # 1. Test db.py
    import db

    test_user = "rocker_test_42"
    test_pass = "superSecret123"

    # Clean up if exists from previous run
    with db.get_connection() as conn:
        conn.execute("DELETE FROM users WHERE username = ?", (test_user,))
        conn.commit()

    # Create user
    u = db.create_user(test_user, test_pass, "🎸")
    assert u["username"] == test_user, "User creation username mismatch"
    assert u["avatar_url"] == "🎸", "User avatar mismatch"
    print("1. User registration in DB: PASSED")

    # Duplicate check
    try:
        db.create_user(test_user, "other123")
        assert False, "Should raise on duplicate user"
    except ValueError:
        pass
    print("2. Duplicate user prevention: PASSED")

    # Authenticate
    auth = db.authenticate_user(test_user, test_pass)
    assert auth is not None, "Authentication failed for valid credentials"
    assert auth["username"] == test_user

    bad_auth = db.authenticate_user(test_user, "wrongPass")
    assert bad_auth is None, "Authentication succeeded for invalid password"
    print("3. Password verification & hashing: PASSED")

    # Session token
    token = db.create_session(u["id"])
    assert token and len(token) >= 32, "Invalid session token"
    session_user = db.get_user_by_token(token)
    assert session_user and session_user["id"] == u["id"]
    print("4. Session creation and token lookup: PASSED")

    # Update avatar
    updated = db.update_user_avatar(u["id"], "⚡")
    assert updated, "Avatar update failed"
    session_user2 = db.get_user_by_token(token)
    assert session_user2["avatar_url"] == "⚡", "Avatar not updated"
    print("5. Avatar update: PASSED")

    # Save song with structured tabs
    dummy_slices = [
        {
            "start": 0.5,
            "end": 0.8,
            "notes": [{"pitch": 40, "note_name": "E2", "string": 6, "fret": 0}],
        }
    ]
    saved = db.save_song(
        user_id=u["id"],
        title="Intro Riff",
        filename="sample_song.wav",
        snippet_start=0.0,
        snippet_end=3.0,
        tab_text="e|---|",
        structured_tab=dummy_slices,
        notes=[{"pitch": 40}],
    )
    assert saved["id"] > 0
    assert saved["has_tab"] is True
    print("6. Save song with tabs: PASSED")

    # Retrieve saved songs
    songs = db.get_user_saved_songs(u["id"])
    assert len(songs) == 1
    assert songs[0]["title"] == "Intro Riff"
    assert songs[0]["structured_tab"][0]["notes"][0]["fret"] == 0
    print("7. Retrieve saved songs with tab slices: PASSED")

    # Delete saved song
    del_ok = db.delete_saved_song(u["id"], saved["id"])
    assert del_ok is True
    songs_after = db.get_user_saved_songs(u["id"])
    assert len(songs_after) == 0
    print("8. Delete saved song: PASSED")

    # Clean session
    db.delete_session(token)
    assert db.get_user_by_token(token) is None
    print("9. Logout / delete session: PASSED")

    # Clean up test user
    with db.get_connection() as conn:
        conn.execute("DELETE FROM users WHERE username = ?", (test_user,))
        conn.commit()

    # 2. Check Web Assets
    html = (WEB_DIR / "index.html").read_text(encoding="utf-8")
    css = (WEB_DIR / "style.css").read_text(encoding="utf-8")
    js = (WEB_DIR / "app.js").read_text(encoding="utf-8")

    # Verify 3 stripes burger button and drawer in HTML
    assert "btnProfileToggle" in html, "HTML missing btnProfileToggle"
    assert "burger-lines" in html, "HTML missing burger-lines"
    assert "profileDrawer" in html, "HTML missing profileDrawer"
    assert "profileBackdrop" in html, "HTML missing profileBackdrop"
    assert "drawerAuthSection" in html, "HTML missing drawerAuthSection"
    assert "drawerProfileSection" in html, "HTML missing drawerProfileSection"
    assert "formLogin" in html, "HTML missing formLogin"
    assert "formRegister" in html, "HTML missing formRegister"
    assert "savedSongsList" in html, "HTML missing savedSongsList"
    assert "btnSaveToProfile" in html, "HTML missing btnSaveToProfile"
    print("10. HTML profile & 3-stripes drawer structure: PASSED")

    # Verify CSS
    assert ".burger-lines" in css, "CSS missing .burger-lines"
    assert ".profile-drawer" in css, "CSS missing .profile-drawer"
    assert ".saved-song-card" in css, "CSS missing .saved-song-card"
    assert ".btn-save-profile" in css, "CSS missing .btn-save-profile"
    assert ".profile-drawer.is-open" in css, "CSS missing .profile-drawer.is-open"
    print("11. CSS drawer, cards & burger lines styles: PASSED")

    # Verify JS
    assert "checkAuthStatus" in js, "JS missing checkAuthStatus"
    assert "openProfileDrawer" in js, "JS missing openProfileDrawer"
    assert "closeProfileDrawer" in js, "JS missing closeProfileDrawer"
    assert "saveCurrentSongToProfile" in js, "JS missing saveCurrentSongToProfile"
    assert "openSavedSong" in js, "JS missing openSavedSong"
    assert "loadSavedSongs" in js, "JS missing loadSavedSongs"
    assert "handleLogin" in js, "JS missing handleLogin"
    assert "handleRegister" in js, "JS missing handleRegister"
    print("12. JS auth and saved songs controller logic: PASSED")

    print("\nALL AUTH & PROFILE VERIFICATIONS PASSED!")


if __name__ == "__main__":
    test_auth_and_profile()
