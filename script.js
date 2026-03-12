// ===============================
// CANVAS SETUP
// ===============================
const canvas = document.getElementById("gameCanvas")
const ctx = canvas.getContext("2d")

const WIDTH = 800
const HEIGHT = 600


// ===============================
// IMAGES
// ===============================
const bgClean = new Image()
bgClean.src = "assets/green grass.png"

const bgDirty = new Image()
bgDirty.src = "assets/dirty.png"

const playerImg = new Image()
playerImg.src = "assets/sister.png"

const trashImg = new Image()
trashImg.src = "assets/trash.png"


// ===============================
// MUSIC SYSTEM (Web Audio API)
// ===============================
let audioContext
let musicStarted = false

function playMusic(){

if(musicStarted) return
musicStarted = true

audioContext = new (window.AudioContext || window.webkitAudioContext)()

const notes = [261.63, 329.63, 392.00, 329.63]
let index = 0

function playNote(){

const osc = audioContext.createOscillator()
const gain = audioContext.createGain()

osc.type = "sine"
osc.frequency.value = notes[index]

gain.gain.value = 0.05

osc.connect(gain)
gain.connect(audioContext.destination)

osc.start()
osc.stop(audioContext.currentTime + 0.4)

index++
if(index >= notes.length) index = 0

setTimeout(playNote, 400)

}

playNote()
}


// ===============================
// GAME VARIABLES
// ===============================
let player = {
x: WIDTH/2,
y: HEIGHT-120,
size: 80,
speed: 5
}

let trashList = []

let environmentHealth = 100
let spawnTimer = 0

const GAME_TIME = 30
let startTime = 0

let gameState = "intro"


// ===============================
// INPUT SYSTEM
// ===============================
let keys = {}

document.addEventListener("keydown", e=>{

keys[e.key] = true

if(gameState === "intro" && e.code === "Space"){
gameState = "playing"
resetGame()
playMusic()
}

if(gameState === "playing" && e.key === "c"){
environmentHealth -= 10
if(environmentHealth < 0) environmentHealth = 0
}

if((gameState === "happy_end" || gameState === "bad_end") && e.key === "r"){
gameState = "intro"
}

})

document.addEventListener("keyup", e=>{
keys[e.key] = false
})


// ===============================
// FUNCTIONS
// ===============================
function spawnTrash(){

let x = Math.random() * (WIDTH - 50)
let y = Math.random() * (HEIGHT - 200)

trashList.push({
x: x,
y: y,
size: 40
})

}

function resetGame(){

environmentHealth = 100
trashList = []
startTime = Date.now()

}

function drawText(text, x, y, size=28, color="white"){

ctx.fillStyle = color
ctx.font = size + "px Arial"
ctx.fillText(text, x, y)

}

function collide(a,b){

return (
a.x < b.x + b.size &&
a.x + a.size > b.x &&
a.y < b.y + b.size &&
a.y + a.size > b.y
)

}


// ===============================
// GAME LOOP
// ===============================
function gameLoop(){

ctx.clearRect(0,0,WIDTH,HEIGHT)


// ===============================
// INTRO SCREEN
// ===============================
if(gameState === "intro"){

ctx.fillStyle = "#141428"
ctx.fillRect(0,0,WIDTH,HEIGHT)

drawText("ECO CHOICE", 260, 250, 50, "cyan")
drawText("Press SPACE to Start", 270, 320)

}


// ===============================
// GAMEPLAY
// ===============================
else if(gameState === "playing"){

spawnTimer++

if(spawnTimer > 90){
spawnTrash()
spawnTimer = 0

environmentHealth -= 2
if(environmentHealth < 0) environmentHealth = 0
}


// PLAYER MOVEMENT
if(keys["ArrowLeft"]) player.x -= player.speed
if(keys["ArrowRight"]) player.x += player.speed
if(keys["ArrowUp"]) player.y -= player.speed
if(keys["ArrowDown"]) player.y += player.speed


// BACKGROUND
if(environmentHealth > 50){
ctx.drawImage(bgClean,0,0,WIDTH,HEIGHT)
}else{
ctx.drawImage(bgDirty,0,0,WIDTH,HEIGHT)
}


// TRASH
trashList.forEach((trash,index)=>{

ctx.drawImage(trashImg,trash.x,trash.y,40,40)

if(collide(player,trash)){

trashList.splice(index,1)

environmentHealth += 5
if(environmentHealth > 100) environmentHealth = 100

}

})


// PLAYER
ctx.drawImage(playerImg,player.x,player.y,80,80)


// TIMER
let secondsPassed = (Date.now()-startTime)/1000
let remaining = Math.max(0, GAME_TIME - Math.floor(secondsPassed))

drawText("Health: " + environmentHealth, 20, 40)
drawText("Time: " + remaining, 20, 80)
drawText("Press C to litter", 20, 120)


// END CONDITION
if(remaining === 0){

if(environmentHealth >= 96){
gameState = "happy_end"
}else{
gameState = "bad_end"
}

}

}


// ===============================
// HAPPY ENDING
// ===============================
else if(gameState === "happy_end"){

ctx.fillStyle = "#7ed957"
ctx.fillRect(0,0,WIDTH,HEIGHT)

drawText("HAPPY ENDING!", 240, 250, 50, "green")
drawText("The city is clean and peaceful 🌿", 200, 320, 28, "black")
drawText("Press R to Restart", 270, 380, 28, "black")

}


// ===============================
// BAD ENDING
// ===============================
else if(gameState === "bad_end"){

ctx.fillStyle = "#7a2d2d"
ctx.fillRect(0,0,WIDTH,HEIGHT)

drawText("BAD ENDING...", 250, 250, 50, "white")
drawText("The environment collapsed ☠", 210, 320)
drawText("Press R to Restart", 260, 380)

}


requestAnimationFrame(gameLoop)

}

gameLoop()