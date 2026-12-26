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
let nextLaunchDelay = 350
let reduceMotion = false

const randomBetween = (min: number, max: number) => Math.random() * (max - min) + min

const burst = (x: number, y: number, mainColor: string, accent: string) => {
  const sparkCount = 68
  for (let index = 0; index < sparkCount; index += 1) {
    const angle = (Math.PI * 2 * index) / sparkCount + randomBetween(-0.035, 0.035)
    const speed = randomBetween(1.5, index % 5 === 0 ? 5.8 : 4.3)
    const color = index % 7 === 0 ? '#fff7df' : index % 3 === 0 ? accent : mainColor
    sparks.push({
      x,
      y,
      previousX: x,
      previousY: y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      life: randomBetween(42, 78),
      maxLife: 78,
      color,
      width: randomBetween(1, 2.2),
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
  context.clearRect(0, 0, width, height)

  if (timestamp - lastLaunch >= nextLaunchDelay) {
    launchRocket()
    lastLaunch = timestamp
    nextLaunchDelay = randomBetween(650, 1050)
  }

  context.save()
  context.globalCompositeOperation = 'lighter'

  for (let index = rockets.length - 1; index >= 0; index -= 1) {
    const rocket = rockets[index]
    const oldY = rocket.y
    rocket.y -= rocket.speed
    context.strokeStyle = rocket.color
    context.globalAlpha = 0.72
    context.lineWidth = 2
    context.shadowBlur = 9
    context.shadowColor = rocket.color
    context.beginPath()
    context.moveTo(rocket.x, oldY + 3)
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
    spark.x += spark.velocityX
    spark.y += spark.velocityY
    spark.velocityX *= 0.985
    spark.velocityY = spark.velocityY * 0.985 + 0.035
    spark.life -= 1

    if (spark.life <= 0) {
      sparks.splice(index, 1)
      continue
    }

    const fade = Math.min(1, spark.life / (spark.maxLife * 0.38))
    context.globalAlpha = fade * 0.82
    context.strokeStyle = spark.color
    context.lineWidth = spark.width * fade
    context.shadowBlur = 8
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
  if (!reduceMotion) animationFrame = window.requestAnimationFrame(animate)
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
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.fireworks-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
