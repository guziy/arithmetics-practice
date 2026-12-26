<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

interface Rocket {
  x: number
  y: number
  targetY: number
  speed: number
  color: string
  accent: string
}

interface Spark {
  x: number
  y: number
  previousX: number
  previousY: number
  velocityX: number
  velocityY: number
  life: number
  maxLife: number
  color: string
  width: number
}

const canvas = ref<HTMLCanvasElement | null>(null)
const palette = ['#55d6be', '#f4b860', '#ff796c', '#a99aff', '#80c9ff']
const rockets: Rocket[] = []
const sparks: Spark[] = []

let context: CanvasRenderingContext2D | null = null
let animationFrame = 0
let width = 0
let height = 0
let lastLaunch = 0
let lastFrame = 0
let nextLaunchDelay = 350
let reduceMotion = false

const randomBetween = (min: number, max: number) => Math.random() * (max - min) + min

const burst = (x: number, y: number, mainColor: string, accent: string) => {
  const sparkCount = 96
  for (let index = 0; index < sparkCount; index += 1) {
    const angle = (Math.PI * 2 * index) / sparkCount + randomBetween(-0.035, 0.035)
    const speed = randomBetween(1.8, index % 5 === 0 ? 6.2 : 4.8)
    const color = index % 7 === 0 ? '#fff7df' : index % 3 === 0 ? accent : mainColor
    sparks.push({
      x,
      y,
      previousX: x,
      previousY: y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      life: randomBetween(58, 100),
      maxLife: 100,
      color,
      width: randomBetween(1.6, 3),
    })
  }
}

const launchRocket = () => {
  const colorIndex = Math.floor(Math.random() * palette.length)
  const accentIndex = (colorIndex + 2) % palette.length
  rockets.push({
    x: randomBetween(width * 0.12, width * 0.88),
    y: height + 12,
    targetY: randomBetween(height * 0.12, height * 0.55),
    speed: randomBetween(7, 10),
    color: palette[colorIndex],
    accent: palette[accentIndex],
  })
}

const drawStaticBurst = (x: number, y: number, color: string) => {
  if (!context) return
  context.save()
  context.globalCompositeOperation = 'lighter'
  context.fillStyle = color
  context.shadowBlur = 14
  context.shadowColor = color
  for (let index = 0; index < 16; index += 1) {
    const angle = (Math.PI * 2 * index) / 16
    const distance = index % 2 === 0 ? 46 : 36
    context.beginPath()
    context.arc(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, 2, 0, Math.PI * 2)
    context.fill()
  }
  context.restore()
}

const renderReducedMotion = () => {
  if (!context) return
  context.clearRect(0, 0, width, height)
  drawStaticBurst(width * 0.2, height * 0.24, palette[0])
  drawStaticBurst(width * 0.8, height * 0.2, palette[1])
  drawStaticBurst(width * 0.72, height * 0.55, palette[3])
}

const resizeCanvas = () => {
  const element = canvas.value
  if (!element) return
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  width = window.innerWidth
  height = window.innerHeight
  element.width = Math.round(width * scale)
  element.height = Math.round(height * scale)
  context = element.getContext('2d')
  context?.setTransform(scale, 0, 0, scale, 0, 0)
  if (reduceMotion) renderReducedMotion()
}

const animate = (timestamp: number) => {
  if (!context) return
  const delta = lastFrame ? Math.min((timestamp - lastFrame) / (1000 / 60), 2.5) : 1
  lastFrame = timestamp
  context.clearRect(0, 0, width, height)

  if (timestamp - lastLaunch >= nextLaunchDelay) {
    launchRocket()
    lastLaunch = timestamp
    nextLaunchDelay = randomBetween(480, 780)
  }

  context.save()
  context.globalCompositeOperation = 'lighter'

  for (let index = rockets.length - 1; index >= 0; index -= 1) {
    const rocket = rockets[index]
    const oldY = rocket.y
    rocket.y -= rocket.speed * delta
    context.strokeStyle = rocket.color
    context.globalAlpha = 0.98
    context.lineWidth = 3
    context.shadowBlur = 17
    context.shadowColor = rocket.color
    context.beginPath()
    context.moveTo(rocket.x, oldY + rocket.speed * delta * 0.75)
    context.lineTo(rocket.x, rocket.y)
    context.stroke()

    if (rocket.y <= rocket.targetY) {
      burst(rocket.x, rocket.y, rocket.color, rocket.accent)
      rockets.splice(index, 1)
    }
  }

  for (let index = sparks.length - 1; index >= 0; index -= 1) {
    const spark = sparks[index]
    spark.previousX = spark.x
    spark.previousY = spark.y
    spark.x += spark.velocityX * delta
    spark.y += spark.velocityY * delta
    const drag = 0.985 ** delta
    spark.velocityX *= drag
    spark.velocityY = spark.velocityY * drag + 0.035 * delta
    spark.life -= delta

    if (spark.life <= 0) {
      sparks.splice(index, 1)
      continue
    }

    const fade = Math.min(1, spark.life / (spark.maxLife * 0.3))
    context.globalAlpha = fade * 0.98
    context.strokeStyle = spark.color
    context.lineWidth = spark.width * fade
    context.shadowBlur = 13
    context.shadowColor = spark.color
    context.beginPath()
    context.moveTo(spark.previousX, spark.previousY)
    context.lineTo(spark.x, spark.y)
    context.stroke()
  }

  context.restore()
  animationFrame = window.requestAnimationFrame(animate)
}

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  resizeCanvas()
  if (!reduceMotion) {
    burst(width * 0.28, height * 0.3, palette[0], palette[2])
    burst(width * 0.72, height * 0.24, palette[1], palette[3])
    animationFrame = window.requestAnimationFrame(animate)
  }
  window.addEventListener('resize', resizeCanvas)
})

onBeforeUnmount(() => {
  window.cancelAnimationFrame(animationFrame)
  window.removeEventListener('resize', resizeCanvas)
})
</script>

<template>
  <div class="fireworks" aria-hidden="true">
    <canvas ref="canvas" class="fireworks-canvas" />
  </div>
</template>

<style scoped>
.fireworks {
  position: fixed;
  inset: 0;
  z-index: 6;
  overflow: hidden;
  pointer-events: none;
}

.fireworks-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
