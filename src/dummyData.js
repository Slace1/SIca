// Données de démonstration. Les personnes et les morceaux sont inventés.
export const lire = (k, d) => { try { return JSON.parse(localStorage.getItem("sica2-" + k)) ?? d; } catch { return d; } };
export const ecrire = (k, v) => { try { localStorage.setItem("sica2-" + k, JSON.stringify(v)); } catch { /* stockage indisponible */ } };

export const ME = { id: "me", username: "Slace", desc: "Electronic music, from Paris", city: "Paris", from: "France", bio: "I make electronic music, and i love progressive house and future bass" };
export const Users = [
    { id: 1, username: "Kanel", desc: "Techno, only at night", city: "Lyon", from: "France" },
    { id: 2, username: "Moha Lys", desc: "Organic house", city: "Marseille", from: "Morocco" },
    { id: 3, username: "petit pan", desc: "Lo-fi and rain", city: "Nantes", from: "France" },
    { id: 4, username: "Ondine G.", desc: "Ambient, water, long tails", city: "Brest", from: "France" },
    { id: 5, username: "Slow Comet", desc: "Future bass dreamer", city: "Brussels", from: "Belgium" },
    { id: 6, username: "Fauve 174", desc: "Drum and bass, no sleep", city: "Lille", from: "France" },
    { id: 7, username: "Tess K.", desc: "Trap beats and vocals", city: "Paris", from: "Haiti" },
];
export const qui = (id) => (id === "me" ? { ...ME, ...(lire("user", {}) || {}) } : Users.find((u) => u.id === Number(id)) || ME);

export const Posts = [
    { id: "p1", userId: 5, date: "5 min ago", title: "Parachute", genre: "Future bass", seed: 6, desc: "First drop that made my neighbour knock. In a good way.", like: 32, comment: 9 },
    { id: "p2", userId: 2, date: "20 min ago", title: "Citronnade", genre: "House", seed: 2, desc: "Summer demo, the bass is still a bit loud. Be honest.", like: 18, comment: 4 },
    { id: "p3", userId: 4, date: "1 hour ago", title: "Marée basse", genre: "Ambient", seed: 5, desc: "Recorded on a beach in Brittany, then stretched for a week.", like: 61, comment: 12 },
    { id: "p4", userId: 1, date: "3 hours ago", title: "Gare de triage", genre: "Techno", seed: 1, desc: "134 BPM, one synth, no mercy.", like: 44, comment: 7 },
    { id: "p5", userId: 3, date: "yesterday", title: "Trois sucres", genre: "Lo-fi", seed: 3, desc: "For late homework.", like: 73, comment: 15 },
    { id: "p6", userId: 6, date: "yesterday", title: "Ligne 14", genre: "Drum and bass", seed: 7, desc: "Rush hour, but faster.", like: 27, comment: 3 },
    { id: "p7", userId: 7, date: "2 days ago", title: "Verre pilé", genre: "Trap", seed: 4, desc: "Looking for a voice on this one.", like: 35, comment: 21 },
    { id: "p8", userId: 5, date: "3 days ago", title: "Confettis", genre: "Future bass", seed: 11, desc: "The happy one of the EP.", like: 22, comment: 2 },
    { id: "p9", userId: 4, date: "1 week ago", title: "Sous le givre", genre: "Ambient", seed: 12, desc: "Play it when it snows.", like: 58, comment: 6 },
];
export const ProjectsData = [
    { id: 1, userId: 5, date: "2 days ago", title: "Vocals for a future bass drop", desc: "Everything is ready except eight bars of singing. Any language, phone recording is fine for the demo.", need: "Voice", votes: 14 },
    { id: 2, userId: 2, date: "3 days ago", title: "Mix and master, 4 tracks", desc: "Clean stems, organic house. Can trade for visuals.", need: "Mix", votes: 9 },
    { id: 3, userId: 4, date: "5 days ago", title: "Animated cover for a single", desc: "A 10 second loop, water and light.", need: "Visual", votes: 21 },
    { id: 4, userId: 3, date: "2 weeks ago", title: "Finish a track I gave up on", desc: "I have the beginning and the end, not the middle. Bring me a bridge.", need: "Production", votes: 17 },
    { id: 5, userId: 1, date: "2 weeks ago", title: "Jazz players for a live take", desc: "Six people, one evening, one take. Message me.", need: "Instrument", votes: 33 },
];
export const Listes = {
    groups: { titre: "Groups", action: ["Join", "Joined"], items: [["Future bass lovers", "Chords, wobbles and kawaii drops.", "1 240 members"], ["Home studio, small budget", "Good sound without expensive gear.", "3 018 members"], ["Finish your track", "One track finished per month. We check.", "684 members"], ["Field recording", "Doors, trains, birds, fridges.", "412 members"], ["Women and minorities in electronic music", "Share, help, play together.", "957 members"]] },
    questions: { titre: "Questions", action: ["Follow", "Following"], items: [["How do you keep a kick and a sub apart?", "Mine fight all the time below 60 Hz.", "18 answers"], ["Do you finish a track before mixing it?", "I keep going back and never finish.", "31 answers"], ["First gig next month, any advice?", "45 minutes, small bar, my own tracks.", "24 answers"], ["Is it ok to publish a demo?", "Afraid of being judged on it later.", "40 answers"]] },
    events: { titre: "Events", action: ["I'm in", "See you there"], items: [["Blind listening night", "Ten tracks, no names, one vote.", "Online, Friday 21:00"], ["Beatmaking in one hour", "Everybody starts from the same sample.", "Online, Sunday 17:00"], ["Open decks", "Fifteen minutes each, all levels.", "Paris, Saturday 19:00"]] },
    courses: { titre: "Courses", action: ["Start", "Started"], items: [["Chords that move", "Four progressions and why they work.", "6 lessons"], ["A clean low end", "Sidechain, phase, and when to stop.", "4 lessons"], ["From loop to track", "Turn eight bars into three minutes.", "8 lessons"], ["Release your music", "Distribution, artwork, credits.", "5 lessons"]] },
};
export const Reponses = ["Yes! Send me the stems and I listen tonight.", "Nice, I like your last track. What tempo?", "I am in. Tomorrow evening?", "Good idea. I have something half finished that could fit."];
