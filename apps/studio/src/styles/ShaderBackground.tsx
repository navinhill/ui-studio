import { Dithering, GodRays, GrainGradient, ImageDithering, MeshGradient, Warp } from "@paper-design/shaders-react"
import { type ModeColors } from "@navin_hill/ui-studio-theme"

import { blendTone, opaqueHex, resolveMixTones } from "../workbench/BackgroundColorMix"

interface ShaderBackgroundProps {
  colors: ModeColors
}

/**
 * WebGL background layer powered by @paper-design/shaders-react.
 * Faithfully reflects the chosen 1-, 2-, or 3-color mix along with rotation,
 * X/Y placement offset, and scale.
 */
export default function ShaderBackground({ colors }: ShaderBackgroundProps) {
  const { background } = colors
  const back = opaqueHex(background)
  const mixTones = resolveMixTones(colors, {
    colorMixCount: background.colorMixCount ?? (background.variant === "dithering" ? 1 : 2),
    color1Source: background.adjacentSource ?? "accent",
    color1Custom: background.adjacentColor,
    color2Source: background.tertiarySource ?? "secondary",
    color2Custom: background.tertiaryColor,
    color3Source: background.color3Source ?? "tertiary",
    color3Custom: background.color3Color,
  })
  const mixHexes = mixTones.map(opaqueHex)
  const c1 = mixHexes[0]!
  const c2 = mixHexes[1] ?? c1
  const softMid = opaqueHex(blendTone(background, mixTones[0]!, 0.45))

  const rotation = background.shaderAngle ?? 0
  const offsetX = background.shaderOffsetX ?? 0
  const offsetY = background.shaderOffsetY ?? 0
  const scale = background.shaderScale ?? 1

  const opacity = Math.max(0, Math.min(1, background.opacity * (0.45 + 0.45 * background.patternOpacity)))
  const frame = {
    position: "fixed" as const, inset: 0, zIndex: -2, pointerEvents: "none" as const,
    opacity, transition: "opacity 200ms ease",
  }
  const fill = { width: "100%", height: "100%" }
  const sizing = {
    minPixelRatio: 0.5,
    maxPixelCount: 2_200_000,
    style: fill,
    rotation,
    offsetX,
    offsetY,
    scale,
  }

  if (background.variant === "dithering") {
    return (
      <div style={frame} data-background-shader="dithering" aria-hidden>
        <Dithering
          {...sizing}
          colorBack={back}
          colorFront={c1}
          shape={background.shaderShape}
          type={background.shaderType}
          size={background.shaderSize}
          speed={background.shaderSpeed}
        />
      </div>
    )
  }

  if (background.variant === "image-dithering") {
    return (
      <div style={frame} data-background-shader="image-dithering" aria-hidden>
        {background.image ? (
          <>
            <ImageDithering
              {...sizing}
              key={background.imageMode}
              image={background.image}
              colorBack={back}
              colorFront={c1}
              colorHighlight={c2}
              type={background.shaderType}
              size={Math.max(1, background.shaderSize)}
              colorSteps={background.imageMode === "original" ? 4 : mixHexes.length >= 2 ? 3 : 2}
              originalColors={background.imageMode === "original"}
              speed={background.shaderSpeed}
              fit="cover"
            />
            {background.imageMode === "original" ? (
              <div aria-hidden style={{ position: "absolute", inset: 0, background: back, opacity: 0.5 }} />
            ) : null}
          </>
        ) : (
          <div
            className="grid h-full w-full place-items-center"
            style={{ background: `radial-gradient(circle at 30% 30%, ${c1}, transparent 55%), radial-gradient(circle at 75% 65%, ${c2}, transparent 55%), ${back}` }}
          />
        )}
      </div>
    )
  }

  if (background.variant === "mesh-gradient") {
    const meshColors =
      mixHexes.length === 1
        ? [back, c1, softMid, back]
        : mixHexes.length === 2
          ? [back, c1, c2, back]
          : [back, mixHexes[0]!, mixHexes[1]!, mixHexes[2]!, back]
    return (
      <div style={frame} data-background-shader="mesh-gradient" aria-hidden>
        <MeshGradient
          {...sizing}
          colors={meshColors}
          speed={background.shaderSpeed}
          distortion={0.72}
          swirl={0.45}
          grainMixer={0.05}
          grainOverlay={0.08}
        />
      </div>
    )
  }

  if (background.variant === "warp") {
    const warpColors = mixHexes.length === 1 ? [back, c1, softMid] : [back, ...mixHexes]
    const warpShape =
      background.shaderShape === "wave" || background.shaderShape === "ripple"
        ? "stripes"
        : background.shaderShape === "dots"
          ? "checks"
          : "edge"
    return (
      <div style={frame} data-background-shader="warp" aria-hidden>
        <Warp
          {...sizing}
          colors={warpColors}
          shape={warpShape}
          proportion={0.5}
          softness={0.85}
          distortion={0.42}
          swirl={0.55}
          swirlIterations={6}
          speed={background.shaderSpeed}
        />
      </div>
    )
  }

  if (background.variant === "god-rays") {
    return (
      <div style={frame} data-background-shader="god-rays" aria-hidden>
        <GodRays
          {...sizing}
          colorBack={back}
          colorBloom={c1}
          colors={mixHexes}
          bloom={0.35}
          intensity={0.55}
          density={0.35}
          spotty={0.4}
          midSize={0.28}
          midIntensity={0.45}
          speed={background.shaderSpeed}
        />
      </div>
    )
  }

  // grain-gradient — excludes organic "blob" (bacteria) and polka "dots" shapes
  const grainShape =
    background.shaderShape === "wave"
      ? "wave"
      : background.shaderShape === "ripple"
        ? "ripple"
        : background.shaderShape === "sphere"
          ? "sphere"
          : background.shaderShape === "warp"
            ? "truchet"
            : "corners"
  return (
    <div style={frame} data-background-shader="grain-gradient" aria-hidden>
      <GrainGradient
        {...sizing}
        colorBack={back}
        colors={mixHexes}
        speed={background.shaderSpeed}
        shape={grainShape}
        softness={0.82}
        intensity={0.35}
        noise={0.28}
      />
    </div>
  )
}
