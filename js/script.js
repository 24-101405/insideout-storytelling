"use strict";
document.addEventListener("DOMContentLoaded", () => {
  const sequences = [...document.querySelectorAll(".sequence")];
  const progressBar = document.getElementById("filmProgress");
  const languageBtn = document.getElementById("languageBtn");
  const musicBtn = document.getElementById("musicBtn");
  const audio = document.getElementById("soundtrack");
  const acceptBtn = document.getElementById("acceptBtn");
  const feedback = document.getElementById("choiceFeedback");
  const choiceScene = document.querySelector(".choice-scene");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let language = "en";
  let accepted = false;
  let pending = false;
  const clamp = value => Math.max(0, Math.min(1, value));




const skyStops = [
  {
    top: [32, 23, 65],
    mid: [84, 57, 126],
    bottom: [19, 14, 46],
    a: [170, 117, 249],
    b: [255, 215, 126],
    c: [113, 115, 223]
  },

  {
    top: [55, 28, 75],
    mid: [117, 64, 115],
    bottom: [33, 18, 61],
    a: [235, 132, 190],
    b: [255, 203, 122],
    c: [147, 105, 210]
  },

  {
    top: [120, 69, 83],
    mid: [221, 163, 78],
    bottom: [95, 49, 99],
    a: [255, 211, 88],
    b: [255, 240, 161],
    c: [241, 129, 115]
  },

  {
    top: [15, 42, 93],
    mid: [47, 110, 166],
    bottom: [9, 27, 67],
    a: [103, 183, 255],
    b: [129, 212, 255],
    c: [92, 112, 225]
  },

  {
    top: [92, 28, 71],
    mid: [162, 54, 82],
    bottom: [39, 19, 68],
    a: [255, 97, 110],
    b: [235, 115, 184],
    c: [167, 103, 235]
  },

  {
    top: [47, 31, 93],
    mid: [98, 67, 137],
    bottom: [21, 16, 57],
    a: [188, 135, 255],
    b: [255, 191, 117],
    c: [113, 185, 236]
  },

  {
    top: [67, 47, 118],
    mid: [151, 97, 165],
    bottom: [32, 24, 75],
    a: [255, 213, 111],
    b: [249, 148, 190],
    c: [130, 206, 255]
  }
];

const emotionSky = document.getElementById("emotionSky");

function blendSkyColors(color1, color2, progress) {
  return color1.map((value, index) => {
    return Math.round(
      value + (color2[index] - value) * progress
    );
  }).join(" ");
}





function updateEmotionSky() {
  if (!emotionSky || !sequences.length) return;

  const viewportCenter = window.innerHeight / 2;

  const centers = sequences.map(section => {
    const rect = section.getBoundingClientRect();

    return rect.top + rect.height / 2;
  });

  let index = 0;

  while (
    index < centers.length - 2 &&
    viewportCenter > centers[index + 1]
  ) {
    index++;
  }

  const distance = centers[index + 1] - centers[index];

  const progress = clamp(
    (viewportCenter - centers[index]) /
    Math.max(1, distance)
  );

  const currentColors = skyStops[index];
  const nextColors = skyStops[
    Math.min(index + 1, skyStops.length - 1)
  ];

  const colorKeys = ["top", "mid", "bottom", "a", "b", "c"];

  colorKeys.forEach(key => {
    const cssVariable = key.length === 1
      ? `--sky-light-${key}`
      : `--sky-${key}`;

    emotionSky.style.setProperty(
      cssVariable,
      blendSkyColors(
        currentColors[key],
        nextColors[key],
        progress
      )
    );
  });

  const scroll = window.scrollY;

  emotionSky.style.setProperty(
    "--sky-shift",
    `${Math.sin(scroll / 620) * 65}px`
  );

  emotionSky.style.setProperty(
    "--sky-drift",
    `${Math.sin(scroll / 950) * 95}px`
  );
}


  function updateFilm() {
    pending = false;
    const vh = window.innerHeight;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    progressBar.style.width = `${clamp(window.scrollY / maxScroll) * 100}%`;
    sequences.forEach(sequence => {
      const rect = sequence.getBoundingClientRect();
      const travel = Math.max(1, rect.height - vh);
      // Progress advances while the sticky stage is held in the viewport.
      const progress = clamp(-rect.top / travel);
      const reveal = clamp((progress - .08) / .24);
      sequence.style.setProperty("--p", progress.toFixed(4));
      sequence.style.setProperty("--reveal", reveal.toFixed(4));
    });
    updateEmotionSky();
  }
  function scheduleUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(updateFilm);
  }
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  updateFilm();

  function translate() {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    // Keep controls positioned consistently even in RTL.
    document.querySelectorAll("[data-en][data-ar]").forEach(element => {
      element.textContent = element.dataset[language];
    });
    languageBtn.textContent = language === "ar" ? "🌐 AR" : "🌐 EN";
    languageBtn.setAttribute("aria-label", language === "ar" ? "Switch to English" : "Switch to Arabic");
    if (accepted) feedback.textContent = language === "ar" ? "كل شعور ينتمي إلى الحكاية. تابع التمرير!" : "Every feeling belongs. Keep scrolling!";
  }
  languageBtn.addEventListener("click", () => {
    language = language === "en" ? "ar" : "en";
    translate();
  });

  function updateMusic() {
    const playing = !audio.paused;
    musicBtn.textContent = playing ? "♫ ON" : "♫ OFF";
    musicBtn.setAttribute("aria-pressed", String(playing));
    musicBtn.setAttribute("aria-label", playing ? "Pause soundtrack" : "Play soundtrack");
  }
  musicBtn.addEventListener("click", async () => {
    if (!audio.paused) { audio.pause(); updateMusic(); return; }
    try { audio.volume = .28; await audio.play(); }
    catch (error) { console.warn("Soundtrack unavailable. Add assets/audio/ambient.mp3", error); musicBtn.textContent = "♫ N/A"; return; }
    updateMusic();
  });
  audio.addEventListener("pause", updateMusic);
  audio.addEventListener("play", updateMusic);
  audio.addEventListener("error", () => { musicBtn.textContent = "♫ N/A"; });

  acceptBtn.addEventListener("click", () => {
    accepted = true;
    choiceScene.classList.add("accepted");
    acceptBtn.setAttribute("aria-pressed", "true");
    feedback.textContent = language === "ar" ? "كل شعور ينتمي إلى الحكاية. تابع التمرير!" : "Every feeling belongs. Keep scrolling!";
    if (!prefersReducedMotion.matches) {
      document.querySelector(".finale").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  function restart() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? "instant" : "smooth" });
  }
  document.getElementById("replayBtn").addEventListener("click", restart);
  document.getElementById("watchAgain").addEventListener("click", restart);

  
  
  const lumi = document.getElementById("lumiGuide");
  const lumiSpeech = document.getElementById("lumiSpeech");
  const lumiSpeechText = document.getElementById("lumiSpeechText");
  const lumiSecret = document.getElementById("lumiSecret");
  const lumiHint = document.getElementById("lumiHint");
  const lumiLocation = document.getElementById("sceneLocation");
  const constellation = document.getElementById("lumiConstellation");
  const lumiScenes = [
    { color:"#ffe5a0", name:["THE BEGINNING","البداية"], lines:[["Psst… I'm Lumi. Follow me.","أنا لومي... اتبعني!"],["Every light hides a story.","كل نور يخفي حكاية."]], path:[[.5,.59],[.67,.36],[.49,.33],[.3,.53]] },
    { color:"#ffce73", name:["THE FRACTURE","التصدّع"], lines:[["Wait… did you see that crack?","لحظة... هل رأيت هذا الشرخ؟"],["Five pieces. Five feelings. We must find them!","خمس قطع... خمس مشاعر. علينا إيجادها!"]], path:[[.25,.35],[.46,.25],[.74,.48],[.83,.23]] },
    { color:"#fff3a3", name:["THE CHASE","المطاردة"], lines:[["Joy! The first piece is escaping!","فرح! القطعة الأولى تهرب!"],["Happiness alone can't catch it…","السعادة وحدها لا تكفي للإمساك بها..."]], path:[[.82,.24],[.63,.39],[.45,.2],[.7,.5]] },
    { color:"#91d9ff", name:["THE TRUTH","الحقيقة"], lines:[["The rain is showing us something…","المطر يكشف لنا شيئًا..."],["Some tears deserve to be remembered.","بعض الدموع تستحق أن نتذكرها."]], path:[[.72,.28],[.5,.2],[.23,.44],[.42,.57]] },
    { color:"#ff94bd", name:["THE STORM","العاصفة"], lines:[["Hold on! The feelings are fighting!","تمسّك جيدًا! المشاعر تتصارع!"],["Look! Together, they're stronger!","انظر! معًا يصبحون أقوى!"]], path:[[.37,.28],[.75,.22],[.8,.53],[.52,.37]] },
    { color:"#e9bdff", name:["YOUR CHOICE","اختيارك"], lines:[["This is the part I can't do alone.","هذا الجزء لا أستطيع فعله وحدي."],["Will you help me hold every feeling?","هل ستساعدني في تقبّل كل شعور؟"]], path:[[.48,.28],[.7,.35],[.63,.18],[.5,.27]] },
    { color:"#fff6be", name:["THE LAST LIGHT","النور الأخير"], lines:[["You did it. They're coming home!","نجحت! إنها تعود إلى موطنها!"],["I was never the last light. You were.","لم أكن النور الأخير... بل كنت أنت."]], path:[[.55,.2],[.31,.32],[.5,.3],[.78,.23]] }
  ];
  const mix = (a,b,t) => a+(b-a)*t;
  const smooth = t => { t=clamp(t); return t*t*(3-2*t); };
  function lumiPath(points, t) {
    const scaled=clamp(t)*(points.length-1);
    const index=Math.min(points.length-2,Math.floor(scaled));
    const u=smooth(scaled-index);
    return [mix(points[index][0],points[index+1][0],u),mix(points[index][1],points[index+1][1],u)];
  }
  let lastLumiX=-100,lastLumiY=-100,lastTrailTime=0,lastLumiKey="",secretVisible=false;
  let lumiSceneIndex=0;
  function getLumiScene() {
    const center=window.innerHeight*.5;
    let closest=0,best=Infinity;
    sequences.forEach((seq,i)=>{
      const rect=seq.getBoundingClientRect();
      const distance=rect.top>center?rect.top-center:rect.bottom<center?center-rect.bottom:0;
      if(distance<best){best=distance;closest=i;}
    });
    return closest;
  }
  function updateLumi() {
    const index=getLumiScene();
    const seq=sequences[index], data=lumiScenes[index];
    const rect=seq.getBoundingClientRect();
    const progress=clamp(-rect.top/Math.max(1,rect.height-window.innerHeight));
    const [nx,ny]=lumiPath(data.path,progress);
    const size=lumi.getBoundingClientRect().width||84;
    const x=nx*window.innerWidth-size/2;
    const y=ny*window.innerHeight-size/2;
    const deltaX=x-lastLumiX;
    const tilt=prefersReducedMotion.matches?0:Math.max(-17,Math.min(17,deltaX*.35));
    lumi.style.transform=`translate3d(${x}px,${y}px,0) rotate(${tilt}deg)`;
    lumi.style.opacity="1";
    lumi.style.setProperty("--lumi-color",data.color);
    lumiSecret.style.transform=`translate3d(${x+(size-76)/2}px,${y+(size-76)/2}px,0)`;
    lumiSecret.style.opacity="1";
    lumiSecret.setAttribute("aria-label",language==="ar"?"اسأل لومي عن سر":"Ask Lumi for a secret");
    lumiSceneIndex=index;
    const lineIndex=progress>.57?1:0;
    const key=`${index}:${lineIndex}:${language}:${secretVisible}`;
    if(key!==lastLumiKey && !secretVisible){
      lumiSpeechText.textContent=data.lines[lineIndex][language==="ar"?1:0];
      lastLumiKey=key;
    }
    const visible=progress>.1&&progress<.88;
    lumiSpeech.classList.toggle("show",visible||secretVisible);
    const speechWidth=Math.min(330,window.innerWidth*.65);
    const left=Math.max(8,Math.min(window.innerWidth-speechWidth-8,x+size+12));
    const top=Math.max(74,Math.min(window.innerHeight-120,y-14));
    lumiSpeech.style.left=`${left}px`;
    lumiSpeech.style.top=`${top}px`;
    lumiLocation.textContent=data.name[language==="ar"?1:0];
    lumiHint.classList.toggle("show",index===0&&progress<.35);
    seq.querySelector(".stage")?.style.setProperty("--lumi-local-x",`${nx*100}%`);
    seq.querySelector(".stage")?.style.setProperty("--lumi-local-y",`${ny*100}%`);
    const now=performance.now();
    if(!prefersReducedMotion.matches && now-lastTrailTime>55 && Math.hypot(x-lastLumiX,y-lastLumiY)>3){
      const dot=document.createElement("span");
      dot.className="lumi-trail-dot";
      dot.style.left=`${x+size*.5}px`;dot.style.top=`${y+size*.5}px`;
      dot.style.setProperty("--col",data.color);
      dot.style.setProperty("--sz",`${3+Math.random()*6}px`);
      constellation.appendChild(dot);
      dot.addEventListener("animationend",()=>dot.remove(),{once:true});
      lastTrailTime=now;
    }
    lastLumiX=x;lastLumiY=y;
  }
  window.addEventListener("scroll",()=>requestAnimationFrame(updateLumi),{passive:true});
  window.addEventListener("resize",()=>requestAnimationFrame(updateLumi));
  languageBtn.addEventListener("click",()=>{lastLumiKey="";updateLumi();});
  lumiSecret.addEventListener("click",()=>{
    secretVisible=true;
    document.body.classList.add("lumi-magic");
    const messages=language==="ar"?[
      "سر صغير: حتى الحزن يحمل نورًا.","أنا لا أطير وحدي... أنت تحرّكني!","انظر جيدًا: لكل لون معنى."
    ]:["A secret: even sadness carries light.","I'm not flying alone… you're moving me!","Look closely: every color means something."];
    lumiSpeechText.textContent=messages[(lumiSceneIndex+Math.floor(window.scrollY/500))%messages.length];
    lumiSpeech.classList.add("show");
    window.setTimeout(()=>{secretVisible=false;document.body.classList.remove("lumi-magic");lastLumiKey="";updateLumi();},2200);
  });
  acceptBtn.addEventListener("click",()=>{
    lumiSpeechText.textContent=language==="ar"?"أنت النور الذي كنا نبحث عنه!":"You were the light we needed!";
    lumiSpeech.classList.add("show");
  });
  updateLumi();

});
