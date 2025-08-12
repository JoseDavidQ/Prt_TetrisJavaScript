import './style.css'
import { BLOCK_SIZE, BOARD_WITH, BOARD_HEIGHT, EVENT_MOVEMENTS } from './consts.js'

const audio = new Audio('./public/Music.mp3')
audio.volume = 0.3
audio.play()

// Inicializamos el canvas
const canvas = document.querySelector('canvas')
const context = canvas.getContext('2d')
const $score = document.querySelector('span')


let score = 0

canvas.width = BLOCK_SIZE * BOARD_WITH
canvas.height = BLOCK_SIZE * BOARD_HEIGHT

context.scale(BLOCK_SIZE, BLOCK_SIZE)

// Board
const board = createBoard(BOARD_WITH, BOARD_HEIGHT) 

function createBoard(width, height) {
  return Array(height).fill().map(() => Array(width).fill(0))
}


const piece = {
  position:{x:5, y:5},
  shape: [
    [1, 1],
    [1, 1]
  ]
}


// Randomizar las piezas 
const PIECES = [
 [
  [1,1],
  [1,1]
 ],
 [
  [1, 1, 1, 1]
 ],
 [
  [0,1,0],
  [1,1,1]
 ],
 [
  [1,1,0],
  [0,1,1]
 ],
 [
  [1,1],
  [0,1],
  [0,1]
 ],
 [
  [1,1],
  [1,0],
  [1,0]
 ],
 [
  [1],
  [1],
  [1],
  [1]
 ]
]

let DropTime = 0
let lastTime = 0
function update (time = 0){
  const deltaTime = time - lastTime
  lastTime = time
  DropTime += deltaTime

  if (DropTime > 1000) { // Cada segundo
    piece.position.y += 1
    DropTime = 0

    if (checkCollision()) {
      piece.position.y -= 1 // Revertir el movimiento si hay colisión
      solidifyPiece() // Fijar la pieza al tablero
      removeRows() // Eliminar filas completas
    }
  }


  draw()
  window.requestAnimationFrame(update)
}

function draw(){
  context.fillStyle = 'black'
  context.fillRect(0, 0, canvas.width, canvas.height)

  board.forEach((row, y) => {
    row.forEach((value,x)=> {
      if (value == 1) {
        context.fillStyle = 'blue'
        context.fillRect(x, y, 1, 1)
      }
    })
  })

  piece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value == 1){
        context.fillStyle = 'yellow'
        context.fillRect(x + piece.position.x , y + piece.position.y, 1, 1)
      }
    })
  })

  $score.innerText = score

}

document.addEventListener('keydown', event => {
  if (event.key === EVENT_MOVEMENTS.LEFT){
    piece.position.x -= 1
    if (checkCollision()){
      piece.position.x += 1 // Revertir el movimiento si hay colisión
    }
  } else if (event.key === EVENT_MOVEMENTS.RIGHT){
    piece.position.x += 1 
    if (checkCollision()){
      piece.position.x -= 1
    }
  } else if (event.key === EVENT_MOVEMENTS.DOWN){
    piece.position.y += 1
    if (checkCollision()){
      piece.position.y -= 1 
      solidifyPiece() // Fijar la pieza al tablero
      removeRows() 
    }
  } else if ( event.key === EVENT_MOVEMENTS.UP){
      const rotated = []

      for (let i = 0; i < piece.shape[0].length; i++) {
        const newRow = []
        for (let j = piece.shape.length - 1; j >= 0; j--){
          newRow.push(piece.shape[j][i])
        }
        rotated.push(newRow)
    }
    const previousShape = piece.shape
    piece.shape = rotated
    if (checkCollision()) {
      // Revertir la rotación si hay colisión
      piece.shape = previousShape
    }
  }
})

function checkCollision(){
  return piece.shape.find((row,y) => {
    return row.find((value, x) =>{
      return (value != 0 && 
        board [y + piece.position.y]?.[x + piece.position.x] != 0) 
    })
  })
}

function solidifyPiece(){
  piece.shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value == 1){
       board[y + piece.position.y][x + piece.position.x] = 1
      }
    })
  })

  // Reiniciar la pieza
  piece.position.x = Math.floor(Math.random() * (BOARD_WITH / 2 - 2))
  piece.position.y = 0

  // se randomiza la pieza cuando ya se solidfuca la anterior
  piece.shape = PIECES[Math.floor(Math.random() * PIECES.length)]

  // Verificar si la nueva pieza colisiona inmediatamente o el gameOver
  if (checkCollision()) {
    alert('Game Over')
    board.forEach(row => row.fill(0)) // Reiniciar el tablero
}
}

function removeRows(){
  const rowsToRemove = []

  board.forEach((row, y) => {
    if (row.every(value => value != 0)){
      rowsToRemove.push(y)
    }
  })

  rowsToRemove.forEach(y => {
    board.splice(y,1)
    const newRow = Array(BOARD_WITH).fill(0) // Llena la fila que era de 1 a 0
    board.unshift(newRow) // Añadir una nueva fila vacía al principio
    score += 100 // Incrementar el score por cada fila eliminada
  })
}


update()