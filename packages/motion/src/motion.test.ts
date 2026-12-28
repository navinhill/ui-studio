import assert from "node:assert/strict"
import test from "node:test"

import {
  MOTION_DISTANCES,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  MOTION_RECIPE_IDS,
  MOTION_RECIPES,
  getMotionRecipe,
  isMotionRecipeId,
} from "./catalog.ts"
import { motionCss, motionTokensCss, motionUtilitiesCss } from "./css.ts"

test("recipe ids are unique and match the recipes list", () => {
  assert.equal(new Set(MOTION_RECIPE_IDS).size, MOTION_RECIPE_IDS.length)
  assert.equal(MOTION_RECIPES.length, MOTION_RECIPE_IDS.length)
  for (const id of MOTION_RECIPE_IDS) assert.ok(getMotionRecipe(id), `missing recipe ${id}`)
})

test("every recipe declares a component, trigger, provenance and defaults", () => {
  const components = new Set(["Reveal", "Stagger", "TextReveal", "Marquee", "CircularText", "Counter", "ScrollProgress", "Parallax", "Float", "Grain", "PixelWipe", "Handwriting", "ImageCurtain", "HoverLift"])
  for (const recipe of MOTION_RECIPES) {
    assert.ok(components.has(recipe.component), `${recipe.id} has unknown component ${recipe.component}`)
    assert.ok(["inView", "mount", "hover", "scroll", "always"].includes(recipe.trigger))
    assert.ok(recipe.provenance.length > 10, `${recipe.id} needs provenance`)
    assert.ok(recipe.defaults && typeof recipe.defaults === "object")
  }
})

test("motion tokens cover durations, easings and distances", () => {
  assert.ok(Object.keys(MOTION_DURATIONS).length >= 6)
  assert.ok(Object.keys(MOTION_EASINGS).length >= 5)
  for (const easing of Object.values(MOTION_EASINGS)) {
    assert.match(easing.css, /^cubic-bezier\(/)
    assert.equal(easing.framer.length, 4)
  }
  assert.ok(Object.values(MOTION_DISTANCES).includes(20))
})

test("tokens CSS exposes every duration and easing as a custom property", () => {
  const css = motionTokensCss()
  for (const id of Object.keys(MOTION_DURATIONS)) {
    const kebab = id.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())
    assert.ok(css.includes(`--motion-duration-${kebab}:`), `missing duration var ${id}`)
  }
  for (const [id, easing] of Object.entries(MOTION_EASINGS)) {
    const kebab = id.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())
    assert.ok(css.includes(`--motion-ease-${kebab}: ${easing.css};`), `missing easing var ${id}`)
  }
})

test("zero-JS utilities include keyframes and a reduced-motion guard", () => {
  const css = motionUtilitiesCss()
  for (const name of ["ui-reveal-fade", "ui-reveal-up", "ui-reveal-scale", "ui-reveal-blur"]) assert.ok(css.includes(`@keyframes ${name}`))
  assert.ok(css.includes("prefers-reduced-motion: reduce"))
  assert.ok(css.includes("animation-timeline: view()"))
  assert.equal(motionCss(), motionTokensCss() + "\n" + motionUtilitiesCss())
  for (const token of ['@keyframes ui-float', '[data-loop="float"]', '[data-grain]', '[data-motion="image-curtain"]', '[data-hover="lift"]']) assert.ok(css.includes(token), `missing zero-JS utility ${token}`)
})

test("recipe id guard", () => {
  assert.equal(isMotionRecipeId("reveal-up"), true)
  assert.equal(isMotionRecipeId("not-a-recipe"), false)
  assert.equal(isMotionRecipeId(42), false)
})

test("archive-backed recipes cover ambient float, grain and pixel wipe", () => {
  for (const id of ["float", "grain", "pixel-wipe"]) {
    const recipe = getMotionRecipe(id)
    assert.ok(recipe, `missing recipe ${id}`)
    assert.ok(isMotionRecipeId(id))
    assert.ok(recipe.provenance.length > 10)
  }
  assert.equal(getMotionRecipe("float")?.component, "Float")
  assert.equal(getMotionRecipe("grain")?.component, "Grain")
  assert.equal(getMotionRecipe("pixel-wipe")?.component, "PixelWipe")
})

test("harvested wave-1 motion recipes cover handwriting, image-curtain and hover-lift", () => {
  assert.equal(MOTION_RECIPES.length, 20)
  assert.equal(getMotionRecipe("handwriting")?.component, "Handwriting")
  assert.equal(getMotionRecipe("image-curtain")?.component, "ImageCurtain")
  assert.equal(getMotionRecipe("hover-lift")?.component, "HoverLift")
})
