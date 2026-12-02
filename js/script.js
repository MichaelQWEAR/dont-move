let scenes = ["sceneIntro", "sceneFeed", "sceneNotify", "sceneMirror", "sceneQuiet"];
let currentScene = 0;

let stillTime = 0;
let stillNeeded = 3000;
let secretNeeded = 60000;
let canAdvance = false;
let secretEnding = false;

let blurAmount = 0;
let lastX = -1;
let lastY = -1;

let totalDistance = 0;
let totalScroll = 0;
let lastScrollY = 0;
let timeHere = 0;
let totalStill = 0;

let pushedAway = 0;
let notesOnScreen = 0;
let leftWaiting = 0;
let notifyTimer;
let dragged = null;
let grabX = 0;
let grabY = 0;
let topLayer = 1;

let quietReady = false;
let pageActive = true;

let feedUsers = [
    "@jess.w",
    "Sponsored",
    "@utm.confessions",
    "@raptors",
    "@mike_eats",
    "Suggested for you",
    "@cp24",
    "@alex.c",
    "Sponsored",
    "@clips.daily",
    "Mom shared",
    "@catsofmississauga",
    "Trending",
    "@techtok",
    "Suggested for you",
    "@jess.w"
];

let feedTexts = [
    "POV: you said you would sleep at 11",
    "AirPods Pro 40% off. Today only.",
    "whoever keeps taking my seat on the 3rd floor of the library, I know who you are",
    "Top 10 plays from last night",
    "this ramen place in Square One is actually so good",
    "Study with me: 6 hour pomodoro session",
    "Snow warning for the GTA this weekend",
    "is Quercus down for anyone else??",
    "Free shipping on your first order",
    "he did NOT see that coming",
    "10 foods that help you sleep better",
    "my cat every time I open the fridge",
    "#finalsweek",
    "iPhone settings you should turn off right now",
    "People also watched",
    "ok last post tonight I promise"
];

let notifyApps = [
    "Instagram",
    "Quercus",
    "Uber Eats",
    "Duolingo",
    "Discord",
    "Gmail",
    "Snapchat",
    "Weather",
    "Calendar",
    "Battery",
    "Steam",
    "TikTok"
];

let notifyTexts = [
    "jess.w liked your photo",
    "New announcement in CCT 360",
    "Your order is 5 minutes away",
    "Don't lose your 47 day streak!",
    "12 new messages in #general",
    "3 new emails",
    "alex.c sent you a snap",
    "Snow starting at 4 PM",
    "CCT 360 starts in 30 minutes",
    "20% battery remaining",
    "The Winter Sale is live",
    "You have new followers"
];

function showScene(number) {
    for (let i = 0; i < scenes.length; i++) {
        document.getElementById(scenes[i]).style.display = "none";
    }
    document.getElementById(scenes[number]).style.display = "flex";
    currentScene = number;
    stillTime = 0;
    window.scrollTo(0, 0);
    lastScrollY = 0;

    if (number === 0) {
        canAdvance = true;
    } else if (number === 1) {
        canAdvance = false;
        startFeed();
    } else if (number === 2) {
        canAdvance = false;
        document.body.style.backgroundColor = "";
        startNotify();
    } else if (number === 3) {
        canAdvance = false;
        startMirror();
    } else {
        canAdvance = false;
        clearInterval(notifyTimer);
        startQuiet();
    }
}

function breakStillness() {
    stillTime = 0;
    if (currentScene === 4 && quietReady === true) {
        endQuiet();
    }
}

function tick() {
    if (pageActive === false) {
        return;
    }
    timeHere = timeHere + 100;
    stillTime = stillTime + 100;
    if (stillTime >= 1000) {
        totalStill = totalStill + 100;
    }

    blurAmount = blurAmount * 0.9;
    if (currentScene === 0) {
        document.getElementById("introTitle").style.filter = "blur(" + blurAmount + "px)";
        document.getElementById("introText").style.filter = "blur(" + blurAmount + "px)";
    }

    if (stillTime >= secretNeeded && currentScene < 4) {
        secretEnding = true;
        showScene(4);
    }

    let bar = document.getElementById("stillBar");
    if (canAdvance === true) {
        let percent = Math.min(100, stillTime / stillNeeded * 100);
        bar.style.width = percent + "%";
        if (stillTime >= stillNeeded) {
            canAdvance = false;
            bar.style.width = "0%";
            showScene(currentScene + 1);
        }
    } else {
        bar.style.width = "0%";
    }
}

function startFeed() {
    let feedList = document.getElementById("feedList");
    feedList.innerHTML = "";
    for (let i = 0; i < feedTexts.length; i++) {
        let post = document.createElement("div");
        post.className = "post";
        post.innerHTML = "<span class=\"postUser\">" + feedUsers[i] + "</span><br>" + feedTexts[i];
        feedList.appendChild(post);
    }
    updateFeed();
}

function updateFeed() {
    let maxScroll = document.body.scrollHeight - window.innerHeight;
    let progress = window.scrollY / maxScroll;
    if (progress > 1) {
        progress = 1;
    }

    let red = Math.round(255 + (192 - 255) * progress);
    let green = Math.round(215 + (192 - 215) * progress);
    let blue = Math.round(0 + (192 - 0) * progress);
    document.body.style.backgroundColor = "rgb(" + red + ", " + green + ", " + blue + ")";

    let posts = document.getElementsByClassName("post");
    for (let i = 0; i < posts.length; i++) {
        posts[i].style.opacity = 1 - progress * 0.7;
    }

    let screens = window.scrollY / window.innerHeight;
    document.getElementById("feedCounter").innerHTML = screens.toFixed(1) + " screens";

    if (progress > 0.97) {
        canAdvance = true;
    } else {
        canAdvance = false;
    }
}

function startNotify() {
    pushedAway = 0;
    notesOnScreen = 0;
    document.getElementById("notifyArea").innerHTML = "";
    spawnNotification();
    notifyTimer = setInterval(spawnNotification, 1200);
}

function spawnNotification() {
    if (notesOnScreen >= 14) {
        return;
    }
    let note = document.createElement("div");
    note.className = "notification";
    let pick = Math.floor(Math.random() * notifyTexts.length);
    note.innerHTML = "<b>" + notifyApps[pick] + "</b><br>" + notifyTexts[pick];

    let noteWidth = 260;
    if (window.innerWidth <= 600) {
        noteWidth = 200;
    }
    let maxLeft = window.innerWidth - noteWidth - 80;
    let maxTop = window.innerHeight - 140;
    note.style.left = (40 + Math.floor(Math.random() * maxLeft)) + "px";
    note.style.top = (40 + Math.floor(Math.random() * maxTop)) + "px";
    note.style.zIndex = topLayer;
    topLayer = topLayer + 1;

    note.addEventListener("mousedown", function (event) {
        startDrag(note, event);
    });
    document.getElementById("notifyArea").appendChild(note);
    notesOnScreen = notesOnScreen + 1;
}

function startDrag(note, event) {
    if (note.className === "notification gone") {
        return;
    }
    dragged = note;
    grabX = event.clientX - note.offsetLeft;
    grabY = event.clientY - note.offsetTop;
    note.style.zIndex = topLayer;
    topLayer = topLayer + 1;
    breakStillness();
}

function moveDrag(event) {
    if (dragged !== null) {
        dragged.style.left = (event.clientX - grabX) + "px";
        dragged.style.top = (event.clientY - grabY) + "px";
        breakStillness();
    }
}

function endDrag() {
    if (dragged !== null) {
        let left = dragged.offsetLeft;
        let top = dragged.offsetTop;
        let right = left + dragged.offsetWidth;
        let bottom = top + dragged.offsetHeight;
        if (left < 10 || top < 10 || right > window.innerWidth - 10 || bottom > window.innerHeight - 10) {
            pushAway(dragged);
        }
        dragged = null;
    }
}

function pushAway(note) {
    note.className = "notification gone";
    pushedAway = pushedAway + 1;
    notesOnScreen = notesOnScreen - 1;
    setTimeout(function () {
        note.style.display = "none";
    }, 400);
    if (pushedAway === 8) {
        finishNotify();
    }
}

function finishNotify() {
    clearInterval(notifyTimer);
    leftWaiting = notesOnScreen;

    let notes = document.getElementsByClassName("notification");
    for (let i = 0; i < notes.length; i++) {
        notes[i].className = "notification gone";
    }
    setTimeout(function () {
        document.getElementById("notifyArea").innerHTML = "";
    }, 500);

    document.getElementById("notifyHint").style.display = "none";
    document.getElementById("notifyEndText").innerHTML = "8 cleared. " + leftWaiting + " still on the screen.";
    document.getElementById("notifyEnd").style.display = "block";
    canAdvance = true;
}

function startMirror() {
    let seconds = Math.floor(timeHere / 1000);
    let minutes = Math.floor(seconds / 60);
    let rest = seconds - minutes * 60;

    let lines = [];
    lines.push("Mouse moved: " + Math.round(totalDistance).toLocaleString() + " px");
    lines.push("That is " + (totalDistance / window.innerWidth).toFixed(1) + " screen widths");
    lines.push("Scrolled: " + Math.round(totalScroll).toLocaleString() + " px");
    lines.push("Notifications cleared: " + pushedAway + " (" + leftWaiting + " left)");
    lines.push("Time on this page: " + minutes + " min " + rest + " s");
    lines.push("Time spent still: " + Math.floor(totalStill / 1000) + " s");

    let mirrorList = document.getElementById("mirrorList");
    mirrorList.innerHTML = "";
    for (let i = 0; i < lines.length; i++) {
        setTimeout(function () {
            let line = document.createElement("p");
            line.className = "line";
            line.innerHTML = lines[i];
            mirrorList.appendChild(line);
        }, i * 1500);
    }

    setTimeout(function () {
        document.getElementById("mirrorHint").style.display = "block";
        stillTime = 0;
        canAdvance = true;
    }, lines.length * 1500);
}

function startQuiet() {
    document.body.className = "dark";
    localStorage.setItem("lastDistance", Math.round(totalDistance));
    if (secretEnding === true) {
        document.getElementById("quietText").innerHTML = "You didn't move for a whole minute.";
    }
    quietReady = false;
    setTimeout(function () {
        quietReady = true;
    }, 5000);
}

function endQuiet() {
    quietReady = false;
    document.getElementById("breathCircle").style.display = "none";
    document.getElementById("quietText").innerHTML = "You moved.";
    document.getElementById("quietRestart").style.display = "block";
}

document.addEventListener("mousemove", function (event) {
    if (lastX !== -1) {
        let dx = event.clientX - lastX;
        let dy = event.clientY - lastY;
        let distance = Math.sqrt(dx * dx + dy * dy);
        totalDistance = totalDistance + distance;
        blurAmount = Math.min(14, blurAmount + distance / 15);
    }
    lastX = event.clientX;
    lastY = event.clientY;
    breakStillness();
});

document.addEventListener("keydown", function () {
    breakStillness();
});

window.addEventListener("scroll", function () {
    let change = window.scrollY - lastScrollY;
    if (change < 0) {
        change = -change;
    }
    totalScroll = totalScroll + change;
    lastScrollY = window.scrollY;
    breakStillness();
    if (currentScene === 1) {
        updateFeed();
    }
});

window.addEventListener("blur", function () {
    pageActive = false;
});

window.addEventListener("focus", function () {
    pageActive = true;
    stillTime = 0;
});

document.addEventListener("mousemove", moveDrag);
document.addEventListener("mouseup", endDrag);

let lastVisit = localStorage.getItem("lastDistance");
if (lastVisit !== null) {
    document.getElementById("introWelcome").innerHTML = "Welcome back. Last time your mouse moved " + Number(lastVisit).toLocaleString() + " px";
}

showScene(0);
setInterval(tick, 100);
