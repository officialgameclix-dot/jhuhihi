"""Reel scripts for ClipCentral India (Facebook only).

Each line: spk (narrator/dadi/papa/mummy/bunty), hi (Devanagari text sent to TTS),
en (Roman Hinglish caption shown on screen), scene (background), cast (who is on screen).
Keep total VO under ~50s; shorten the script here, never speed up audio.
"""

VOICES = {
    "narrator": "pHG3exaXQt8bmTWbaVOs",  # Viraj - Viral Ad & Content
    "dadi": "wSMP2ehaozb5I36yi8vg",      # Dulari Didi - Gentle Old Aunty Character
    "papa": "zT03pEAEi0VHKciJODfn",      # Raju - Relatable Hindi Voice
    "mummy": "C2S5J6WvmHnrQWjUu6Rg",     # Kanika - Warm, Expressive and Natural
    "bunty": "7b9mYhmnp0y2qSH1FnBL",     # Bunty - Funny Best Friend
}

USED_TOPICS = [
    "Dhol Dadi", "Jam Antakshari", "Shaadi Mein Bouncer Bhaukaal", "Dadi Ki Nayi Cycle",
    "Bata Ke Jaungi", "Papa Ka Bottle Jugaad", "Chalti Dukaan", "Do Second Ka Video",
    "Aage Se SUV", "Tanki Pe Car", "Chhat Wali Baraat", "Papa Ka Body Double",
    "Kursi Wali Bundi", "Ghar Ka Bigg Boss", "Japan Wali Gali", "Papa Penguin Mode",
    "Mummy Ka Haul", "Bunty Ka Six Seven", "Papa Ne Pair Chhue", "Gali Mein Tiger",
    "Cover Wali Scooty", "Cooker Mein Plum Cake",
    # added 2026-12-16
    "Kohre Wala Doodh", "Dadi Ka Resolution",
]

FAM = ["dadi", "papa", "mummy", "bunty"]

REELS = {
    "kohre-wala-doodh": {
        "folder": "trend-2026-12-16",
        "title": "Kohre Wala Doodh 🌫️",
        "trend": "North India dense fog / zero visibility season (Dec)",
        "slot": "2026-12-16 16:00 IST",
        "caption": "Kohra itna ghana ki Papa apne hi ghar se doodh maangne lage 😂 Aapke ghar mein kohre mein kaun khoya?",
        "tags": "#HindiComedy #DesiFamily #DesiPapa",
        "lines": [
            dict(spk="narrator", scene="gali_fog", cast=[],
                 hi="उत्तर भारत में कोहरा इतना घना है कि कुछ दिख ही नहीं रहा... और पापा निकले दूध लेने।",
                 en="North India mein kohra itna ghana... aur Papa nikle doodh lene!"),
            dict(spk="mummy", scene="home", cast=["mummy", "papa"],
                 hi="सुनिए, दूध लेकर सीधा घर आना, इधर-उधर मत घूमना!",
                 en="Suniye, doodh lekar seedha ghar aana!"),
            dict(spk="papa", scene="home", cast=["mummy", "papa"],
                 hi="अरे मैं इस गली का राजा हूँ, आँख बंद करके भी आ जाऊँगा।",
                 en="Main is gali ka raja hoon, aankh band karke bhi aa jaunga."),
            dict(spk="narrator", scene="gali_fog", cast=["papa"],
                 hi="दस मिनट बाद...",
                 en="10 minute baad..."),
            dict(spk="papa", scene="door_fog", cast=["papa"], props={"papa": "bag"},
                 hi="भैया, आधा किलो दूध देना, जल्दी!",
                 en="Bhaiya, aadha kilo doodh dena, jaldi!"),
            dict(spk="dadi", scene="door_fog", cast=["papa", "dadi"],
                 hi="बेटा, ये दूध की दुकान नहीं है, अपना ही दरवाज़ा है!",
                 en="Beta, ye doodh ki dukaan nahi, apna hi darwaza hai!"),
            dict(spk="papa", scene="door_fog", cast=["papa", "dadi"],
                 hi="माँ? मतलब मैं गली के चार चक्कर लगाकर वापस घर आ गया?",
                 en="Maa? Main gali ke chaar chakkar laga ke wapas aa gaya?"),
            dict(spk="bunty", scene="home", cast=FAM,
                 hi="पापा, अगली बार गूगल मैप्स लगा लेना, घर से घर तक!",
                 en="Papa, agli baar Google Maps laga lena, ghar se ghar tak!"),
            dict(spk="mummy", scene="home", cast=FAM,
                 hi="और दूध कहाँ है?",
                 en="Aur doodh kahan hai?"),
            dict(spk="papa", scene="home", cast=FAM,
                 hi="दूध... वो तो कोहरे में ही खो गया।",
                 en="Doodh... wo toh kohre mein hi kho gaya!"),
            dict(spk="narrator", scene="home", cast=FAM,
                 hi="आपके घर में कोहरे में कौन खोया? कमेंट करके बताओ!",
                 en="Aapke ghar mein kohre mein kaun khoya? Comment karo!"),
        ],
    },
    "dadi-ka-resolution": {
        "folder": "trend-2026-12-16",
        "title": "Dadi Ka 2027 Resolution 📱",
        "trend": "New Year 2027 resolution season",
        "slot": "2026-12-16 22:00 IST",
        "caption": "2027 ke resolution 5 minute bhi nahi tike 😂 Aapka resolution kya hai? Comment mein likho!",
        "tags": "#HindiComedy #DesiFamily #DesiDadi",
        "lines": [
            dict(spk="narrator", scene="newyear", cast=FAM,
                 hi="नया साल आने वाला है, और घर में रेज़ोल्यूशन की लिस्ट बन रही है।",
                 en="Naya saal aane wala hai, aur ghar mein resolution list ban rahi hai!"),
            dict(spk="bunty", scene="newyear", cast=FAM,
                 hi="मेरा रेज़ोल्यूशन: रोज़ सुबह छह बजे उठूँगा!",
                 en="Mera resolution: roz subah 6 baje uthunga!"),
            dict(spk="mummy", scene="newyear", cast=FAM,
                 hi="तुम? तुम तो अलार्म को भी दस बार स्नूज़ करते हो।",
                 en="Tum? Tum toh alarm ko bhi 10 baar snooze karte ho."),
            dict(spk="papa", scene="newyear", cast=FAM,
                 hi="मेरा रेज़ोल्यूशन: इस साल मीठा बिल्कुल बंद!",
                 en="Mera resolution: is saal meetha bilkul band!"),
            dict(spk="dadi", scene="newyear", cast=FAM,
                 hi="और मैं... इस साल फ़ोन पर रील्स नहीं देखूँगी।",
                 en="Aur main... is saal phone pe reels nahi dekhungi."),
            dict(spk="narrator", scene="home", cast=["dadi"], props={"dadi": "phone"},
                 hi="पाँच मिनट बाद...",
                 en="5 minute baad..."),
            dict(spk="bunty", scene="home", cast=["dadi", "bunty"], props={"dadi": "phone"},
                 hi="दादी, आप फ़ोन पर क्या देख रही हो?",
                 en="Dadi, aap phone pe kya dekh rahi ho?"),
            dict(spk="dadi", scene="home", cast=["dadi", "bunty"], props={"dadi": "phone"},
                 hi="ये रील नहीं है बेटा, ये तो न्यूज़ है... बस छोटी-छोटी वाली।",
                 en="Ye reel nahi hai beta, ye toh news hai... bas chhoti-chhoti wali!"),
            dict(spk="papa", scene="home", cast=["dadi", "bunty", "papa"], props={"dadi": "phone", "papa": "laddoo"},
                 hi="बिल्कुल सही माँ। और ये लड्डू भी मीठा नहीं है, प्रसाद है।",
                 en="Bilkul sahi Maa. Aur ye laddoo meetha nahi, prasad hai!"),
            dict(spk="mummy", scene="home", cast=FAM, props={"dadi": "phone", "papa": "laddoo"},
                 hi="इस घर का एक ही रेज़ोल्यूशन है: कल से पक्का!",
                 en="Is ghar ka ek hi resolution hai: KAL SE PAKKA!"),
            dict(spk="narrator", scene="home", cast=FAM,
                 hi="आपका दो हज़ार सत्ताईस का रेज़ोल्यूशन क्या है? कमेंट में लिखो!",
                 en="Aapka 2027 resolution kya hai? Comment mein likho!"),
        ],
    },
}
