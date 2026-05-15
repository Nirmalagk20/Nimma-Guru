import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18n } from "i18n-js";
import * as Localization from "expo-localization";

// All user-visible UI strings live here. DATA from Supabase (Guru names,
// class titles, bio text) is NOT translated — it's stored as the Guru typed it.
const translations = {
  en: {
    common: {
      next: "Next",
      skip: "Skip for now",
      back: "Back",
      save: "Save",
      cancel: "Cancel",
      send: "Send",
      register: "Register for Session",
      thank: "Thank Guru",
      logout: "Logout",
      search: "Search",
      filter_all: "All",
      loading: "Loading...",
      error: "Something went wrong. Try again.",
      coming_soon: "Coming soon",
      get_started: "Get Started",
      sign_in_required: "Sign in required",
      registered: "Registered",
      already_registered: "Already registered",
      could_not_register: "Could not register",
      session_registered: "You're on the list. See you at the Samudaya Bhavana!",
      sent_with_love: "Sent with love",
      send_thanks_msg: "Your thank-you note is on the way.",
      missing_info: "Missing info",
      saved: "Saved",
      save_failed: "Save failed",
      upload_failed: "Upload failed",
      logout_q: "Logout?",
      logout_msg: "You'll need to sign in again to access the app.",
      not_subscribed: "Please sign in to continue.",
    },
    brand: {
      name: "Nimma Guru",
      tagline: "Knowledge Shared is Knowledge Multiplied",
      welcome_sub: "Empowering Village Wisdom for Modern Growth.",
    },
    welcome: {
      continue_as_guru: "Continue as Guru",
      guru_sub: "Share your knowledge with the village",
      continue_as_student: "Continue as Student",
      student_sub: "Learn new skills from local mentors",
      i_am_a: "I am a...",
      mobile_label: "Enter your Mobile Number",
      email_label: "Email",
      email_placeholder: "you@example.com",
      password_label: "Password",
      password_placeholder: "••••••••",
      confirm_password_label: "Confirm password",
      confirm_password_placeholder: "Re-type your password",
      sign_in: "Sign in",
      sign_up: "Sign up",
      need_account: "Don't have an account? Sign up",
      have_account: "Already have an account? Sign in",
      full_name: "Full name",
      full_name_placeholder: "Your name",
      sign_in_failed: "Sign in failed",
      sign_up_failed: "Sign up failed",
      account_created: "Account created",
      account_created_msg: "You can sign in now with the same email and password.",
      weak_password: "Weak password",
      weak_password_msg: "Password must be at least 6 characters.",
      passwords_mismatch: "Passwords don't match",
      passwords_mismatch_msg: "Re-type the same password in both fields.",
      need_email_pw: "Email and password are required.",
      need_name: "Please tell us your name.",
    },
    onboarding: {
      slide1_title: "Welcome to Nimma Guru",
      slide1_sub: "A community of village mentors and learners.",
      slide2_title: "For Gurus",
      slide2_sub: "Share lifelong knowledge — Gyaan-Daan.",
      slide3_title: "For Students",
      slide3_sub: "Learn from local masters — for free.",
    },
    home: {
      greeting: "Namaste",
      greeting_q_student: "Ready to learn today?",
      greeting_q_guru: "Ready to share wisdom?",
      nearby: "Nearby Gurus",
      upcoming: "Upcoming Classes",
      fame: "Wall of Fame",
      view_hero_stories: "View Hero Stories",
      thank_you_notes: "Thank You Notes",
      view_all: "View all",
      contact_guru: "Contact Guru",
      remind_me: "Remind Me",
      search_placeholder: "Search subjects, mentors...",
      no_gurus: "No Gurus yet",
      no_gurus_sub: "Mentors will appear here once they sign up.",
      no_matches: "No matches",
      no_matches_sub: "Try a different subject or clear the search.",
      no_classes: "No classes scheduled",
      no_classes_sub: "Check back soon for community sessions.",
      no_notes: "No notes yet",
      no_notes_sub: "Students' thank-you notes will appear here.",
      top_guru: "Top Guru",
      thank_yous: "thank-yous",
      send_thanks_cta: "Send a Thank-You note",
      edit_guru_cta: "Edit my Guru profile",
    },
    gurus: {
      title: "Find Your Mentor",
      sub: "Filter by subject, location, or availability.",
      view_profile: "View Profile",
      search_placeholder: "Search Gurus, villages...",
      no_match: "No Gurus match",
      no_match_sub: "Try a different subject or clear search.",
    },
    classes: {
      title: "Village Classes",
      sub: "Upcoming sessions at your Samudaya Bhavana.",
      join: "Join Class",
      search_placeholder: "Search by subject, location...",
      no_match: "No classes match",
      no_match_sub: "Try a different category.",
      registered_for: "You're in for",
      could_not_join: "Could not join",
    },
    fame: {
      title: "Wall of Fame",
      sub: "Celebrating Gurus who give back the most.",
      search_placeholder: "Search Gurus on the wall",
      no_leaders: "No leaders yet",
      no_leaders_sub: "Top mentors will appear here as students thank them.",
    },
    appreciation: {
      title: "Gratitude Note",
      sub: "Send a heartfelt thank-you to your Guru.",
      to: "To",
      from: "Namaskara",
      send_with_love: "Send with Love",
      placeholder: "Write your thank-you message...",
      record: "Prefer to speak? Record audio",
      to_which_guru: "To which Guru?",
      your_message: "Your message",
      rate: "Rate this Guru",
      could_not_send: "Could not send",
      missing_pick_message: "Pick a Guru and write a short message.",
    },
    edit: {
      title_guru: "Edit Guru Profile",
      title_student: "Edit Profile",
      bio_label: "Your Story",
      bio_placeholder: "Share your story...",
      add_skill: "Add Skill",
      time_from: "Available from",
      time_until: "Available until",
      save_profile: "Save Profile",
      full_name: "Full name",
      full_name_placeholder: "Your name",
      village: "Village",
      village_placeholder: "Where are you based?",
      headline: "Headline",
      headline_placeholder: "e.g. 30 yrs of farming wisdom",
      years_experience: "Years of experience",
      skills: "Skills",
      photo_upload: "Tap the camera to change your photo.",
      photo_uploading: "Uploading your photo...",
      photo_permission: "Permission needed",
      photo_permission_msg: "Allow photo library access in Settings to change your picture.",
      become_guru: "Become a Guru",
      become_guru_sub: "Turn on to share skills, set availability, and let students find you on the Wall of Fame.",
      profile_saved: "Your profile is up to date.",
      please_name: "Please enter your name.",
    },
    settings: {
      title: "App Settings",
      language: "Language",
      dark_mode: "Dark mode",
      text_size: "Text size",
      high_contrast: "High contrast",
      about: "About Nimma Guru",
      about_body: "Nimma Guru is a community-built directory connecting retired teachers, farmers, and tradespeople with village students who want to learn. It's free, ad-free, and built for Gyaan-Daan.",
      version: "v1.0.0",
      community: "Community Powered",
      profile: "Profile",
      edit_guru_profile: "Edit Guru Profile",
      edit_profile_photo: "Edit Profile & Photo",
      send_thanks: "Send a Thank-You",
      my_classes: "My Classes (coming soon)",
      my_classes_msg: "Creating and managing your own classes is a Guru-side feature being built next. For now your Edit Profile lets you set bio, skills, and availability.",
      signed_in_guru: "Signed in as Guru",
      signed_in_student: "Signed in as Student",
    },
    guru: {
      experience: "Experience",
      rating: "Rating",
      students: "Students",
      village_wisdom: "Village Wisdom",
      subjects_taught: "Subjects taught",
      call_time: "Best time to call",
      to_: "to",
      upcoming_sessions: "Upcoming sessions",
      appreciations: "Appreciations",
      join: "Join",
      edit_my_profile: "Edit my profile",
      thank: "Thank Guru",
      register: "Register for Session",
      sign_in_to_register: "Please sign in to register for a class.",
      sign_in_to_thank: "Please sign in to send a thank-you note.",
    },
  },
  kn: {
    common: {
      next: "ಮುಂದೆ",
      skip: "ಈಗ ಬಿಡಿ",
      back: "ಹಿಂದೆ",
      save: "ಉಳಿಸಿ",
      cancel: "ರದ್ದು",
      send: "ಕಳುಹಿಸಿ",
      register: "ತರಗತಿಗೆ ನೋಂದಣಿ",
      thank: "ಗುರು ಧನ್ಯವಾದ",
      logout: "ಲಾಗೌಟ್",
      search: "ಹುಡುಕಿ",
      filter_all: "ಎಲ್ಲಾ",
      loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
      error: "ಏನೋ ತಪ್ಪಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      coming_soon: "ಶೀಘ್ರದಲ್ಲೇ",
      get_started: "ಪ್ರಾರಂಭಿಸಿ",
      sign_in_required: "ಸೈನ್ ಇನ್ ಅಗತ್ಯ",
      registered: "ನೋಂದಣಿ ಆಗಿದೆ",
      already_registered: "ಈಗಾಗಲೇ ನೋಂದಣಿ",
      could_not_register: "ನೋಂದಣಿ ವಿಫಲ",
      session_registered: "ನೀವು ಪಟ್ಟಿಯಲ್ಲಿ ಇದ್ದೀರಿ. ಸಮುದಾಯ ಭವನದಲ್ಲಿ ಭೇಟಿ!",
      sent_with_love: "ಪ್ರೀತಿಯಿಂದ ಕಳುಹಿಸಲಾಗಿದೆ",
      send_thanks_msg: "ನಿಮ್ಮ ಧನ್ಯವಾದ ಪತ್ರ ತಲುಪುತ್ತಿದೆ.",
      missing_info: "ಮಾಹಿತಿ ಸಿಗಲಿಲ್ಲ",
      saved: "ಉಳಿಸಲಾಗಿದೆ",
      save_failed: "ಉಳಿಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
      upload_failed: "ಅಪ್‌ಲೋಡ್ ವಿಫಲ",
      logout_q: "ಲಾಗೌಟ್ ಮಾಡಬೇಕೆ?",
      logout_msg: "ಆಯ್ಪ್ ಬಳಸಲು ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಬೇಕು.",
      not_subscribed: "ಮುಂದುವರಿಯಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
    },
    brand: {
      name: "ನಮ್ಮ ಗುರು",
      tagline: "ಹಂಚಿದ ಜ್ಞಾನ ಗುಣಿಸಿದ ಜ್ಞಾನ",
      welcome_sub: "ಆಧುನಿಕ ಬೆಳವಣಿಗೆಗಾಗಿ ಗ್ರಾಮ ಜ್ಞಾನ.",
    },
    welcome: {
      continue_as_guru: "ಗುರುವಾಗಿ ಮುಂದುವರಿಯಿರಿ",
      guru_sub: "ನಿಮ್ಮ ಜ್ಞಾನವನ್ನು ಗ್ರಾಮಕ್ಕೆ ಹಂಚಿ",
      continue_as_student: "ವಿದ್ಯಾರ್ಥಿಯಾಗಿ ಮುಂದುವರಿಯಿರಿ",
      student_sub: "ಸ್ಥಳೀಯ ಗುರುಗಳಿಂದ ಕಲಿಯಿರಿ",
      i_am_a: "ನಾನು...",
      mobile_label: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ",
      email_label: "ಇಮೇಲ್",
      email_placeholder: "you@example.com",
      password_label: "ಪಾಸ್‌ವರ್ಡ್",
      password_placeholder: "••••••••",
      confirm_password_label: "ಪಾಸ್‌ವರ್ಡ್ ಖಚಿತಪಡಿಸಿ",
      confirm_password_placeholder: "ಮತ್ತೊಮ್ಮೆ ಪಾಸ್‌ವರ್ಡ್ ಬರೆಯಿರಿ",
      sign_in: "ಸೈನ್ ಇನ್",
      sign_up: "ಸೈನ್ ಅಪ್",
      need_account: "ಖಾತೆ ಇಲ್ಲವೇ? ಸೈನ್ ಅಪ್",
      have_account: "ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ? ಸೈನ್ ಇನ್",
      full_name: "ಪೂರ್ಣ ಹೆಸರು",
      full_name_placeholder: "ನಿಮ್ಮ ಹೆಸರು",
      sign_in_failed: "ಸೈನ್ ಇನ್ ವಿಫಲ",
      sign_up_failed: "ಸೈನ್ ಅಪ್ ವಿಫಲ",
      account_created: "ಖಾತೆ ರಚಿಸಲಾಗಿದೆ",
      account_created_msg: "ಈಗ ಅದೇ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ ಸೈನ್ ಇನ್ ಮಾಡಬಹುದು.",
      weak_password: "ದುರ್ಬಲ ಪಾಸ್‌ವರ್ಡ್",
      weak_password_msg: "ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳಿರಬೇಕು.",
      passwords_mismatch: "ಪಾಸ್‌ವರ್ಡ್ ಒಂದೇ ಇಲ್ಲ",
      passwords_mismatch_msg: "ಎರಡೂ ಕ್ಷೇತ್ರಗಳಲ್ಲಿ ಅದೇ ಪಾಸ್‌ವರ್ಡ್ ಬರೆಯಿರಿ.",
      need_email_pw: "ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಅಗತ್ಯ.",
      need_name: "ನಿಮ್ಮ ಹೆಸರು ತಿಳಿಸಿ.",
    },
    onboarding: {
      slide1_title: "ನಮ್ಮ ಗುರುಗೆ ಸ್ವಾಗತ",
      slide1_sub: "ಗ್ರಾಮ ಗುರು ಮತ್ತು ಕಲಿಕಾರ್ಥಿಗಳ ಸಮುದಾಯ.",
      slide2_title: "ಗುರುಗಳಿಗಾಗಿ",
      slide2_sub: "ಜೀವಮಾನದ ಜ್ಞಾನವನ್ನು ಹಂಚಿ — ಜ್ಞಾನ ದಾನ.",
      slide3_title: "ವಿದ್ಯಾರ್ಥಿಗಳಿಗಾಗಿ",
      slide3_sub: "ಸ್ಥಳೀಯ ತಜ್ಞರಿಂದ ಉಚಿತ ಕಲಿಕೆ.",
    },
    home: {
      greeting: "ನಮಸ್ತೆ",
      greeting_q_student: "ಇಂದು ಕಲಿಯಲು ಸಿದ್ಧವೇ?",
      greeting_q_guru: "ಜ್ಞಾನ ಹಂಚಲು ಸಿದ್ಧವೇ?",
      nearby: "ಹತ್ತಿರದ ಗುರುಗಳು",
      upcoming: "ಮುಂಬರುವ ತರಗತಿಗಳು",
      fame: "ಕೀರ್ತಿ ಗೋಡೆ",
      view_hero_stories: "ವೀರಗಾಥೆಗಳನ್ನು ನೋಡಿ",
      thank_you_notes: "ಧನ್ಯವಾದ ಪತ್ರಗಳು",
      view_all: "ಎಲ್ಲಾ ನೋಡಿ",
      contact_guru: "ಗುರು ಸಂಪರ್ಕಿಸಿ",
      remind_me: "ನೆನಪಿಸಿ",
      search_placeholder: "ವಿಷಯ, ಗುರು ಹುಡುಕಿ...",
      no_gurus: "ಯಾವ ಗುರು ಇಲ್ಲ",
      no_gurus_sub: "ಗುರುಗಳು ಸೈನ್ ಅಪ್ ಮಾಡಿದ ಮೇಲೆ ಇಲ್ಲಿ ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತಾರೆ.",
      no_matches: "ಯಾವುದು ಹೊಂದಿಕೆ ಇಲ್ಲ",
      no_matches_sub: "ಇನ್ನೊಂದು ವಿಷಯ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಹುಡುಕಾಟ ಸ್ಪಷ್ಟಪಡಿಸಿ.",
      no_classes: "ಯಾವ ತರಗತಿಯೂ ಇಲ್ಲ",
      no_classes_sub: "ಸಮುದಾಯ ತರಗತಿಗಳಿಗಾಗಿ ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ.",
      no_notes: "ಯಾವ ಪತ್ರವೂ ಇಲ್ಲ",
      no_notes_sub: "ವಿದ್ಯಾರ್ಥಿಗಳ ಧನ್ಯವಾದ ಪತ್ರಗಳು ಇಲ್ಲಿ ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತವೆ.",
      top_guru: "ಮುಖ್ಯ ಗುರು",
      thank_yous: "ಧನ್ಯವಾದಗಳು",
      send_thanks_cta: "ಧನ್ಯವಾದ ಪತ್ರ ಕಳುಹಿಸಿ",
      edit_guru_cta: "ನನ್ನ ಗುರು ಪ್ರೊಫೈಲ್ ತಿದ್ದಿ",
    },
    gurus: {
      title: "ಗುರು ಹುಡುಕಿ",
      sub: "ವಿಷಯ, ಸ್ಥಳ ಅಥವಾ ಲಭ್ಯತೆಯಿಂದ ಫಿಲ್ಟರ್.",
      view_profile: "ಪ್ರೊಫೈಲ್ ನೋಡಿ",
      search_placeholder: "ಗುರು, ಗ್ರಾಮ ಹುಡುಕಿ...",
      no_match: "ಯಾವ ಗುರು ಹೊಂದಿಕೆ ಇಲ್ಲ",
      no_match_sub: "ಇನ್ನೊಂದು ವಿಷಯ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಹುಡುಕಾಟ ಸ್ಪಷ್ಟಪಡಿಸಿ.",
    },
    classes: {
      title: "ಗ್ರಾಮ ತರಗತಿಗಳು",
      sub: "ಸಮುದಾಯ ಭವನದಲ್ಲಿ ಮುಂಬರುವ ತರಗತಿಗಳು.",
      join: "ತರಗತಿಗೆ ಸೇರಿ",
      search_placeholder: "ವಿಷಯ, ಸ್ಥಳದಿಂದ ಹುಡುಕಿ...",
      no_match: "ಯಾವ ತರಗತಿ ಹೊಂದಿಕೆ ಇಲ್ಲ",
      no_match_sub: "ಇನ್ನೊಂದು ವರ್ಗ ಪ್ರಯತ್ನಿಸಿ.",
      registered_for: "ನೀವು ತರಗತಿಗೆ ಸೇರಿದ್ದೀರಿ",
      could_not_join: "ಸೇರಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
    },
    fame: {
      title: "ಕೀರ್ತಿ ಗೋಡೆ",
      sub: "ಹೆಚ್ಚು ಕೊಡುಗೆ ನೀಡಿದ ಗುರುಗಳಿಗೆ ಶ್ಲಾಘನೆ.",
      search_placeholder: "ಗೋಡೆಯಲ್ಲಿನ ಗುರು ಹುಡುಕಿ",
      no_leaders: "ಯಾವ ನಾಯಕರೂ ಇಲ್ಲ",
      no_leaders_sub: "ವಿದ್ಯಾರ್ಥಿಗಳ ಧನ್ಯವಾದದ ಆಧಾರದ ಮೇಲೆ ಮುಖ್ಯ ಗುರುಗಳು ಇಲ್ಲಿ ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತಾರೆ.",
    },
    appreciation: {
      title: "ಕೃತಜ್ಞತಾ ಪತ್ರ",
      sub: "ನಿಮ್ಮ ಗುರುಗಳಿಗೆ ಹೃತ್ಪೂರ್ವಕ ಧನ್ಯವಾದ.",
      to: "ಪ್ರಿಯ",
      from: "ನಮಸ್ಕಾರ",
      send_with_love: "ಪ್ರೀತಿಯಿಂದ ಕಳುಹಿಸಿ",
      placeholder: "ನಿಮ್ಮ ಧನ್ಯವಾದ ಸಂದೇಶ ಬರೆಯಿರಿ...",
      record: "ಮಾತಾಡಲು ಬಯಸುವಿರಾ? ಧ್ವನಿ ರೆಕಾರ್ಡ್",
      to_which_guru: "ಯಾವ ಗುರುಗೆ?",
      your_message: "ನಿಮ್ಮ ಸಂದೇಶ",
      rate: "ಗುರುಗೆ ರೇಟಿಂಗ್ ನೀಡಿ",
      could_not_send: "ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
      missing_pick_message: "ಒಬ್ಬ ಗುರು ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ಸಂಕ್ಷಿಪ್ತ ಸಂದೇಶ ಬರೆಯಿರಿ.",
    },
    edit: {
      title_guru: "ಗುರು ಪ್ರೊಫೈಲ್ ತಿದ್ದಿ",
      title_student: "ಪ್ರೊಫೈಲ್ ತಿದ್ದಿ",
      bio_label: "ನಿಮ್ಮ ಕಥೆ",
      bio_placeholder: "ನಿಮ್ಮ ಕಥೆ ಹಂಚಿಕೊಳ್ಳಿ...",
      add_skill: "ಕೌಶಲ್ಯ ಸೇರಿಸಿ",
      time_from: "ಲಭ್ಯವಿರುವುದು",
      time_until: "ಲಭ್ಯ ಮುಗಿಯುವುದು",
      save_profile: "ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ",
      full_name: "ಪೂರ್ಣ ಹೆಸರು",
      full_name_placeholder: "ನಿಮ್ಮ ಹೆಸರು",
      village: "ಗ್ರಾಮ",
      village_placeholder: "ನೀವು ಎಲ್ಲಿಂದ?",
      headline: "ಶೀರ್ಷಿಕೆ",
      headline_placeholder: "ಉದಾ. 30 ವರ್ಷಗಳ ಕೃಷಿ ಜ್ಞಾನ",
      years_experience: "ಅನುಭವ (ವರ್ಷಗಳಲ್ಲಿ)",
      skills: "ಕೌಶಲ್ಯಗಳು",
      photo_upload: "ಫೋಟೋ ಬದಲಾಯಿಸಲು ಕ್ಯಾಮೆರಾ ಒತ್ತಿ.",
      photo_uploading: "ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
      photo_permission: "ಅನುಮತಿ ಬೇಕು",
      photo_permission_msg: "ಫೋಟೋ ಬದಲಾಯಿಸಲು ಫೋಟೋ ಪ್ರವೇಶ ಅನುಮತಿಸಿ.",
      become_guru: "ಗುರು ಆಗಿರಿ",
      become_guru_sub: "ಕೌಶಲ್ಯ ಹಂಚಿಕೊಳ್ಳಲು ಮತ್ತು ಕೀರ್ತಿ ಗೋಡೆಯಲ್ಲಿ ಕಾಣಿಸಿಕೊಳ್ಳಲು ಆನ್ ಮಾಡಿ.",
      profile_saved: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಲಾಗಿದೆ.",
      please_name: "ನಿಮ್ಮ ಹೆಸರು ನಮೂದಿಸಿ.",
    },
    settings: {
      title: "ಆಯ್ಪ್ ಸೆಟ್ಟಿಂಗ್ಸ್",
      language: "ಭಾಷೆ",
      dark_mode: "ಕಪ್ಪು ಮೋಡ್",
      text_size: "ಪಠ್ಯ ಗಾತ್ರ",
      high_contrast: "ಹೆಚ್ಚಿನ ಕಾಂಟ್ರಾಸ್ಟ್",
      about: "ನಮ್ಮ ಗುರು ಬಗ್ಗೆ",
      about_body: "ನಮ್ಮ ಗುರು ಎಂಬುದು ನಿವೃತ್ತ ಶಿಕ್ಷಕರು, ರೈತರು ಮತ್ತು ಕಸುಬುದಾರರನ್ನು ಕಲಿಯಲು ಬಯಸುವ ಗ್ರಾಮ ವಿದ್ಯಾರ್ಥಿಗಳೊಂದಿಗೆ ಸಂಪರ್ಕಿಸುವ ಸಮುದಾಯ ಡೈರೆಕ್ಟರಿ. ಇದು ಉಚಿತ, ಜಾಹೀರಾತು ರಹಿತ, ಜ್ಞಾನ ದಾನಕ್ಕಾಗಿ.",
      version: "v1.0.0",
      community: "ಸಮುದಾಯ ಚಾಲಿತ",
      profile: "ಪ್ರೊಫೈಲ್",
      edit_guru_profile: "ಗುರು ಪ್ರೊಫೈಲ್ ತಿದ್ದಿ",
      edit_profile_photo: "ಪ್ರೊಫೈಲ್ ಮತ್ತು ಫೋಟೋ ತಿದ್ದಿ",
      send_thanks: "ಧನ್ಯವಾದ ಕಳುಹಿಸಿ",
      my_classes: "ನನ್ನ ತರಗತಿಗಳು (ಶೀಘ್ರದಲ್ಲೇ)",
      my_classes_msg: "ನಿಮ್ಮ ಸ್ವಂತ ತರಗತಿಗಳನ್ನು ರಚಿಸುವ ಮತ್ತು ನಿರ್ವಹಿಸುವ ಆಯ್ಕೆ ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ. ಸದ್ಯಕ್ಕೆ Edit Profile ನಿಂದ ಬಯೋ, ಕೌಶಲ್ಯ ಮತ್ತು ಲಭ್ಯತೆಯನ್ನು ಹೊಂದಿಸಬಹುದು.",
      signed_in_guru: "ಗುರು ಆಗಿ ಸೈನ್ ಇನ್",
      signed_in_student: "ವಿದ್ಯಾರ್ಥಿಯಾಗಿ ಸೈನ್ ಇನ್",
    },
    guru: {
      experience: "ಅನುಭವ",
      rating: "ರೇಟಿಂಗ್",
      students: "ವಿದ್ಯಾರ್ಥಿಗಳು",
      village_wisdom: "ಗ್ರಾಮ ಜ್ಞಾನ",
      subjects_taught: "ಕಲಿಸುವ ವಿಷಯಗಳು",
      call_time: "ಸಂಪರ್ಕಿಸಲು ಸಮಯ",
      to_: "ಇಂದ",
      upcoming_sessions: "ಮುಂಬರುವ ತರಗತಿಗಳು",
      appreciations: "ಧನ್ಯವಾದಗಳು",
      join: "ಸೇರಿ",
      edit_my_profile: "ನನ್ನ ಪ್ರೊಫೈಲ್ ತಿದ್ದಿ",
      thank: "ಗುರು ಧನ್ಯವಾದ",
      register: "ತರಗತಿಗೆ ನೋಂದಣಿ",
      sign_in_to_register: "ತರಗತಿಗೆ ನೋಂದಣಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.",
      sign_in_to_thank: "ಧನ್ಯವಾದ ಪತ್ರ ಕಳುಹಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
    },
  },
};

const i18n = new I18n(translations);
i18n.enableFallback = true;
i18n.defaultLocale = "en";
const device = Localization.getLocales()[0]?.languageCode ?? "en";
i18n.locale = device === "kn" ? "kn" : "en";

// ---------------------------------------------------------------------------
// React Context — the single source of truth for the current locale.
// LocaleProvider holds locale in useState; setLocale updates that state which
// fires React's normal re-render cascade through every consumer. No pub/sub,
// no useReducer dispatches — just standard Context propagation.
// ---------------------------------------------------------------------------
type LocaleCtx = {
  locale: "en" | "kn";
  setLocale: (l: "en" | "kn") => void;
};

const LocaleContext = createContext<LocaleCtx>({
  locale: "en",
  setLocale: () => {},
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<"en" | "kn">(() => (i18n.locale as "en" | "kn") ?? "en");

  // Restore the user's last choice on cold start.
  useEffect(() => {
    AsyncStorage.getItem("locale")
      .then((stored) => {
        if (stored === "en" || stored === "kn") {
          i18n.locale = stored;
          setLocaleState(stored);
        }
      })
      .catch(() => {});
  }, []);

  const setLocale = useCallback((l: "en" | "kn") => {
    i18n.locale = l;
    AsyncStorage.setItem("locale", l).catch(() => {});
    setLocaleState(l);
  }, []);

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): "en" | "kn" {
  return useContext(LocaleContext).locale;
}

export function useSetLocale(): (l: "en" | "kn") => void {
  return useContext(LocaleContext).setLocale;
}

// Free `t` function — useful for non-component code (e.g. utility helpers).
// Reactive callers should prefer `useT()`.
export function t(key: string, opts?: object): string {
  return i18n.t(key, opts);
}

// Reactive translator: subscribes the calling component to locale changes via
// Context, so the component re-renders whenever the user picks a new language.
export function useT(): (key: string, opts?: object) => string {
  const locale = useLocale();
  // The closure ensures consumers re-render when locale changes (locale is a
  // dependency of this function identity).
  return useCallback((key: string, opts?: object) => i18n.t(key, opts), [locale]);
}

export default i18n;
