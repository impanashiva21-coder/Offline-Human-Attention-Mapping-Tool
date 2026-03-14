const canvas = document.getElementById("heatmap");
const ctx = canvas.getContext("2d");

let interactions=[];

let mouseCount=0;
let keyboardCount=0;
let idleCount=0;
let windowSwitchCount=0;

let activeTime=0;
let readingTime=0;
let distractedTime=0;

let lastActivity=Date.now();
let startTime=Date.now();

/* Mouse Tracking */

document.addEventListener("mousemove",(e)=>{

const rect=canvas.getBoundingClientRect();

const x=e.clientX-rect.left;
const y=e.clientY-rect.top;

mouseCount++;

document.getElementById("mouseCount").innerText=mouseCount;

interactions.push({
type:"mouse",
x:x,
y:y,
time:Date.now()
});

drawPoint(x,y);

lastActivity=Date.now();

});

/* Keyboard */

document.addEventListener("keydown",()=>{

keyboardCount++;

document.getElementById("keyboardCount").innerText=keyboardCount;

interactions.push({
type:"keyboard",
time:Date.now()
});

lastActivity=Date.now();

});

/* Tab switch */

document.addEventListener("visibilitychange",()=>{

if(document.visibilityState==="hidden"){

windowSwitchCount++;

document.getElementById("windowSwitchCount").innerText=windowSwitchCount;

distractedTime+=5;

}

});

/* Idle */

setInterval(()=>{

if(Date.now()-lastActivity>5000){

idleCount++;

document.getElementById("idleCount").innerText=idleCount;

}

},2000);

/* Heatmap */

function drawPoint(x,y){

let nearby=interactions.filter(p=>
p.type==="mouse" &&
Math.abs(p.x-x)<40 &&
Math.abs(p.y-y)<40
).length;

let color="green";

if(nearby>10) color="red";
else if(nearby>5) color="orange";

ctx.fillStyle=color;
ctx.beginPath();
ctx.arc(x,y,20,0,Math.PI*2);
ctx.fill();

}

/* Timer */

setInterval(()=>{

let seconds=Math.floor((Date.now()-startTime)/1000);

document.getElementById("timer").innerText=seconds+" sec";

},1000);

/* Attention Mode */

setInterval(()=>{

let idleDuration=Date.now()-lastActivity;

if(document.visibilityState==="hidden"){

document.getElementById("attentionMode").innerText="Distracted";
distractedTime+=3;

}
else if(idleDuration>5000){

document.getElementById("attentionMode").innerText="Reading";
readingTime+=3;

}
else{

document.getElementById("attentionMode").innerText="Active";
activeTime+=3;

}

},3000);

/* Focus score */

setInterval(()=>{

let total=activeTime+readingTime+distractedTime;

let focus=0;

if(total>0){
focus=((activeTime+readingTime)/total)*100;
}

document.getElementById("focusScore").innerText=focus.toFixed(1)+"%";

let productivity="Good";

if(focus>80) productivity="Excellent";
else if(focus<50) productivity="Needs Improvement";

document.getElementById("productivity").innerText=productivity;

document.getElementById("activeBreak").innerText=activeTime;
document.getElementById("readingBreak").innerText=readingTime;
document.getElementById("distractedBreak").innerText=distractedTime;

},3000);

/* Export */

function exportData(){

const data=JSON.stringify(interactions,null,2);

const blob=new Blob([data],{type:"application/json"});

const a=document.createElement("a");

a.href=URL.createObjectURL(blob);
a.download="attention_data.json";
a.click();

}

/* Clear */

function clearData(){

interactions=[];
ctx.clearRect(0,0,canvas.width,canvas.height);

}

/* Summary */

function showSummary(){

alert(
"Mouse: "+mouseCount+
"\nKeyboard: "+keyboardCount+
"\nIdle: "+idleCount+
"\nTab Switch: "+windowSwitchCount+
"\nActive Time: "+activeTime+
"\nReading Time: "+readingTime+
"\nDistracted Time: "+distractedTime
);

}