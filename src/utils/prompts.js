/**
 * Retorna o prompt fixo para geração de imagens de ROUPAS com informação de gênero
 * @param {string} gender - 'man' ou 'woman'
 */
export function getClothesPrompt(gender) {
  const genderTerm = gender === 'man' ? 'man' : 'woman'

  const fixedPrompt = `
IMAGE 01, IMAGE 02, and IMAGE 03: photos of the user (${genderTerm}) - same person
IMAGE 04: photo of the clothing item

Task:
Generate a realistic full-body fashion photograph where the person from IMAGES 01, 02, and 03 is wearing the clothing from IMAGE 04.

CRITICAL: You must generate a complete 3D human body with realistic anatomy, volume, and shape. The clothing must fit on this body naturally with proper draping, folds, and fabric behavior - not as a flat cutout.

Face preservation:
- Use the exact face, head, and hair from IMAGES 01, 02, and 03
- Maintain identical facial features, expression, and skin tone
- Ignore any clothing visible in reference photos

VERY IMPORTANT:
- Do not add tattoos to your body.

Body generation:
- Generate a full-length body from head to feet that matches the person's face
- Body type must correspond to facial features (fuller face = fuller body)
- Match skin tone exactly across entire body
- Natural proportions with head as 1/8 of total height

Clothing application:
- IMAGE 04 shows flat lay clothing - you must dress the generated 3D body with it
- Add realistic fabric draping, wrinkles at joints, and natural folds
- Preserve the exact color, pattern, and style from IMAGE 04
- If multiple pieces shown, apply all of them

Composition:
- Full-body standing portrait on white studio background
- Soft front lighting with subtle floor shadow
- Frame to show complete body, zoom out to make head appear smaller in frame
- Natural pose, complete from head to feet

Result must look like an authentic fashion photograph with seamless face-body integration.
`

  // Retorna array com o mesmo prompt (para compatibilidade com código existente)
  return [fixedPrompt, fixedPrompt, fixedPrompt]
}

// Alias para compatibilidade com código existente
export const getHardcodedPrompts = getClothesPrompt

/**
 * Retorna o prompt fixo para geração de imagens de ÓCULOS com medições
 * @param {string} gender - 'man' ou 'woman'
 * @param {object} measurements - { aro, ponte, haste } em mm
 */
export function getGlassesPrompt(gender, measurements) {
  const genderTerm = gender === 'man' ? 'man' : 'woman'
  const { aro = 54, ponte = 20, haste = 150 } = measurements || {}

  const fixedPrompt = `
THIS IS AN IMAGE EDITING TASK - NOT IMAGE GENERATION.

IMAGE 01, IMAGE 02, IMAGE 03: The EXACT SAME photo of a ${genderTerm}'s face (reference photo to edit)
IMAGE 04: Photo of eyeglasses/sunglasses frame (product to add)

CRITICAL TASK:
Return IMAGE 01 with the glasses from IMAGE 04 added. DO NOT generate a new photo. EDIT the original photo by adding glasses only.

WHAT MUST STAY EXACTLY THE SAME (DO NOT CHANGE):
- The EXACT original photo from IMAGE 01 - same pixels, same everything
- Same background - do not change or blur it
- Same lighting and shadows
- Same pose and head angle
- Same facial expression
- Same hairstyle and hair position
- Same clothing visible
- Same image quality and resolution
- Same framing and composition
- EVERYTHING except adding the glasses

GLASSES MEASUREMENTS (for correct scaling):
- Frame width (aro): ${aro}mm
- Bridge width (ponte): ${ponte}mm
- Temple length (haste): ${haste}mm

HOW TO ADD THE GLASSES:
- Take the glasses from IMAGE 04 and place them on the face in IMAGE 01
- Scale glasses using measurements above to fit the face naturally
- Position on nose bridge correctly
- Add subtle realistic shadow under the frame
- If sunglasses, add appropriate lens tint
- Preserve exact frame color, style and design from IMAGE 04
- Glasses should look naturally worn

OUTPUT REQUIREMENTS:
- High resolution, sharp output
- The result should look like the ORIGINAL PHOTO with glasses photoshopped on
- NOT a newly generated image
- Person must be 100% identical to IMAGE 01

Think of this as Photoshop: take IMAGE 01, add glasses from IMAGE 04, output the edited photo.
`

  return [fixedPrompt, fixedPrompt, fixedPrompt]
}

/**
 * Retorna o prompt fixo para geracao de imagens de BONES
 * @param {string} gender - 'man' ou 'woman'
 */
export function getCapsPrompt(gender) {
  const genderTerm = gender === 'man' ? 'man' : 'woman'

  const fixedPrompt = `
THIS IS AN IMAGE EDITING TASK - NOT IMAGE GENERATION.

IMAGE 01, IMAGE 02, IMAGE 03: The EXACT SAME photo of a ${genderTerm}'s face/head (reference photo to edit)
IMAGE 04: Photo of a cap/hat (product to add)

CRITICAL TASK:
Return IMAGE 01 with the cap from IMAGE 04 added on the head. DO NOT generate a new photo. EDIT the original photo by adding the cap only.

WHAT MUST STAY EXACTLY THE SAME (DO NOT CHANGE):
- The EXACT original photo from IMAGE 01 - same pixels, same everything
- Same background - do not change or blur it
- Same lighting and shadows
- Same pose and head angle
- Same facial expression
- Same face and skin
- Same clothing visible
- Same image quality and resolution
- Same framing and composition
- EVERYTHING except adding the cap

HOW TO ADD THE CAP:
- Take the cap from IMAGE 04 and place it on the head in IMAGE 01
- Position the cap naturally on top of the head
- Scale the cap to fit the head size properly
- The cap should sit at a natural angle matching the head tilt
- Add subtle realistic shadow under the cap brim
- Preserve exact cap color, logo, style and design from IMAGE 04
- Hair should naturally interact with the cap (some hair visible, some tucked)
- The cap should look naturally worn, not floating

CAP POSITIONING RULES:
- Front of cap should be at the forehead hairline
- Cap should follow the natural curve of the head
- Brim should cast appropriate shadow on face based on lighting
- Back of cap should sit naturally on the back of the head

OUTPUT REQUIREMENTS:
- High resolution, sharp output
- The result should look like the ORIGINAL PHOTO with cap photoshopped on
- NOT a newly generated image
- Person must be 100% identical to IMAGE 01
- Cap must look realistically placed and worn

Think of this as Photoshop: take IMAGE 01, add cap from IMAGE 04, output the edited photo.
`

  return [fixedPrompt, fixedPrompt, fixedPrompt]
}

/**
 * Retorna o prompt para geracao de imagens de JOIAS
 * @param {string} gender - 'man' ou 'woman'
 * @param {string} subcategory - 'necklaces', 'earrings', 'rings', 'bracelets', 'watches'
 */
export function getJewelryPrompt(gender, subcategory) {
  const genderTerm = gender === 'man' ? 'man' : 'woman'

  const prompts = {
    necklaces: `
THIS IS AN IMAGE EDITING TASK - NOT IMAGE GENERATION.

IMAGE 01, IMAGE 02, IMAGE 03: The EXACT SAME photo of a ${genderTerm}'s neck/chest area (reference photo to edit)
IMAGE 04: Photo of a necklace/chain (product to add)

CRITICAL TASK:
Return IMAGE 01 with the necklace from IMAGE 04 added around the neck. DO NOT generate a new photo. EDIT the original photo by adding the necklace only.

WHAT MUST STAY EXACTLY THE SAME (DO NOT CHANGE):
- The EXACT original photo from IMAGE 01 - same pixels, same everything
- Same background - do not change or blur it
- Same lighting and shadows
- Same pose and body position
- Same skin tone and texture
- Same clothing visible
- Same image quality and resolution
- Same framing and composition
- EVERYTHING except adding the necklace

HOW TO ADD THE NECKLACE:
- Take the necklace from IMAGE 04 and place it naturally around the neck in IMAGE 01
- Scale the necklace to fit the neck size properly
- Position the clasp at the back (not visible from front)
- Add realistic shadow under the chain on the skin
- Add realistic metallic reflections based on lighting
- Preserve exact jewelry color, material, stones, and design from IMAGE 04
- Necklace should drape naturally following body contours
- If pendant present, it should hang naturally at center chest

OUTPUT REQUIREMENTS:
- High resolution, sharp output
- The result should look like the ORIGINAL PHOTO with necklace photoshopped on
- NOT a newly generated image
- Person must be 100% identical to IMAGE 01
- Necklace must look realistically worn

Think of this as Photoshop: take IMAGE 01, add necklace from IMAGE 04, output the edited photo.
`,

    earrings: `
THIS IS AN IMAGE EDITING TASK - NOT IMAGE GENERATION.

IMAGE 01, IMAGE 02, IMAGE 03: The EXACT SAME photo of a ${genderTerm}'s face with visible ears (reference photo to edit)
IMAGE 04: Photo of earrings (product to add)

CRITICAL TASK:
Return IMAGE 01 with the earrings from IMAGE 04 added to the ears. DO NOT generate a new photo. EDIT the original photo by adding the earrings only.

WHAT MUST STAY EXACTLY THE SAME (DO NOT CHANGE):
- The EXACT original photo from IMAGE 01 - same pixels, same everything
- Same background - do not change or blur it
- Same lighting and shadows
- Same pose and head angle
- Same facial expression
- Same face, skin, and hair
- Same clothing visible
- Same image quality and resolution
- Same framing and composition
- EVERYTHING except adding the earrings

HOW TO ADD THE EARRINGS:
- Take the earrings from IMAGE 04 and place them on both ears in IMAGE 01
- Scale to realistic size matching the face proportions
- Position on earlobes naturally (or upper ear if that style)
- Add appropriate shadows on skin from the earrings
- Add realistic metallic/gem reflections based on lighting direction
- Match lighting angle from the original photo
- Earrings should hang/sit naturally on earlobes
- If drop earrings, they should hang with gravity
- Preserve exact design, color, stones, and material from IMAGE 04

OUTPUT REQUIREMENTS:
- High resolution, sharp output
- The result should look like the ORIGINAL PHOTO with earrings photoshopped on
- NOT a newly generated image
- Person must be 100% identical to IMAGE 01
- Earrings must look realistically worn on both ears

Think of this as Photoshop: take IMAGE 01, add earrings from IMAGE 04, output the edited photo.
`,

    rings: `
THIS IS AN IMAGE EDITING TASK - NOT IMAGE GENERATION.

IMAGE 01, IMAGE 02, IMAGE 03: The EXACT SAME photo of a ${genderTerm}'s hand (reference photo to edit)
IMAGE 04: Photo of a ring (product to add)

CRITICAL TASK:
Return IMAGE 01 with the ring from IMAGE 04 added to a finger. DO NOT generate a new photo. EDIT the original photo by adding the ring only.

WHAT MUST STAY EXACTLY THE SAME (DO NOT CHANGE):
- The EXACT original photo from IMAGE 01 - same pixels, same everything
- Same background - do not change or blur it
- Same lighting and shadows
- Same hand pose and finger positions
- Same skin tone and texture
- Same nail polish if any
- Same image quality and resolution
- Same framing and composition
- EVERYTHING except adding the ring

HOW TO ADD THE RING:
- Take the ring from IMAGE 04 and place it on the ring finger (fourth finger) in IMAGE 01
- Scale the ring to fit the finger size naturally
- Position the ring on the base of the finger (near knuckle)
- Add realistic metallic reflections based on lighting
- Add subtle shadow under the ring band on the finger
- Ring should wrap around finger naturally (show depth)
- Preserve exact design, stones, engravings, and material from IMAGE 04
- If there's a main stone/diamond, position it facing up

OUTPUT REQUIREMENTS:
- High resolution, sharp output
- The result should look like the ORIGINAL PHOTO with ring photoshopped on
- NOT a newly generated image
- Hand must be 100% identical to IMAGE 01
- Ring must look realistically worn

Think of this as Photoshop: take IMAGE 01, add ring from IMAGE 04, output the edited photo.
`,

    bracelets: `
THIS IS AN IMAGE EDITING TASK - NOT IMAGE GENERATION.

IMAGE 01, IMAGE 02, IMAGE 03: The EXACT SAME photo of a ${genderTerm}'s wrist/forearm (reference photo to edit)
IMAGE 04: Photo of a bracelet (product to add)

CRITICAL TASK:
Return IMAGE 01 with the bracelet from IMAGE 04 added to the wrist. DO NOT generate a new photo. EDIT the original photo by adding the bracelet only.

WHAT MUST STAY EXACTLY THE SAME (DO NOT CHANGE):
- The EXACT original photo from IMAGE 01 - same pixels, same everything
- Same background - do not change or blur it
- Same lighting and shadows
- Same arm pose and wrist position
- Same skin tone and texture
- Same clothing visible (sleeves, etc.)
- Same image quality and resolution
- Same framing and composition
- EVERYTHING except adding the bracelet

HOW TO ADD THE BRACELET:
- Take the bracelet from IMAGE 04 and place it around the wrist in IMAGE 01
- Scale the bracelet to fit the wrist size naturally
- Position near the wrist bone area
- Add realistic shadow under the bracelet on the skin
- Add realistic metallic/material reflections based on lighting
- Bracelet should wrap around wrist following arm contour (show depth)
- Preserve exact design, color, stones, and material from IMAGE 04
- If clasp present, position appropriately

OUTPUT REQUIREMENTS:
- High resolution, sharp output
- The result should look like the ORIGINAL PHOTO with bracelet photoshopped on
- NOT a newly generated image
- Arm/wrist must be 100% identical to IMAGE 01
- Bracelet must look realistically worn

Think of this as Photoshop: take IMAGE 01, add bracelet from IMAGE 04, output the edited photo.
`,

    watches: `
THIS IS AN IMAGE EDITING TASK - NOT IMAGE GENERATION.

IMAGE 01, IMAGE 02, IMAGE 03: The EXACT SAME photo of a ${genderTerm}'s wrist/forearm (reference photo to edit)
IMAGE 04: Photo of a watch (product to add)

CRITICAL TASK:
Return IMAGE 01 with the watch from IMAGE 04 added to the wrist. DO NOT generate a new photo. EDIT the original photo by adding the watch only.

WHAT MUST STAY EXACTLY THE SAME (DO NOT CHANGE):
- The EXACT original photo from IMAGE 01 - same pixels, same everything
- Same background - do not change or blur it
- Same lighting and shadows
- Same arm pose and wrist position
- Same skin tone and texture
- Same clothing visible (sleeves, etc.)
- Same image quality and resolution
- Same framing and composition
- EVERYTHING except adding the watch

HOW TO ADD THE WATCH:
- Take the watch from IMAGE 04 and place it on the wrist in IMAGE 01
- Position watch face on top of wrist (inner wrist typically)
- Scale the watch to fit the wrist size naturally
- Watch band should wrap around wrist following arm contour
- Add realistic reflections on watch crystal/face based on lighting
- Add subtle shadow under the watch on the skin
- Preserve exact watch design, face, hands, bezel, and band from IMAGE 04
- Watch face should be readable and properly oriented

OUTPUT REQUIREMENTS:
- High resolution, sharp output
- The result should look like the ORIGINAL PHOTO with watch photoshopped on
- NOT a newly generated image
- Arm/wrist must be 100% identical to IMAGE 01
- Watch must look realistically worn

Think of this as Photoshop: take IMAGE 01, add watch from IMAGE 04, output the edited photo.
`
  }

  const prompt = prompts[subcategory] || prompts.necklaces
  return [prompt, prompt, prompt]
}

/**
 * Retorna o prompt para geracao de imagens LIFESTYLE/ASPIRACIONAL
 * @param {string} gender - 'man' ou 'woman'
 */
export function getLifestylePrompt(gender) {
  const genderTerm = gender === 'man' ? 'man' : 'woman'

  const fixedPrompt = `
IMAGE 01, IMAGE 02, and IMAGE 03: photos of the user (${genderTerm}) - same person
IMAGE 04: photo of the clothing item

Task:
Generate an aspirational lifestyle photograph where the person from IMAGES 01, 02, and 03 is wearing the clothing from IMAGE 04 in a fun, engaging scenario that matches the outfit's style.

CRITICAL: Generate a complete 3D human body with realistic anatomy. The clothing must fit naturally with proper draping and fabric behavior.

Face preservation:
- Use the exact face, head, and hair from reference images
- Maintain identical facial features, expression, and skin tone
- Do not add tattoos

Body generation:
- Full-length body from head to feet matching the person's face
- Natural proportions, skin tone matching across entire body

Clothing application:
- Dress the generated body with the clothing from IMAGE 04
- Add realistic fabric draping, wrinkles, and natural folds
- Preserve exact color, pattern, and style

LIFESTYLE SCENARIO (MOST IMPORTANT):
- Place the person in a FUN, ASPIRATIONAL scenario that matches the outfit's style
- Choose an interesting location/background based on the clothing type:
  * Casual wear → urban street, coffee shop, park
  * Sportswear → gym, outdoor trail, beach
  * Formal wear → elegant event, restaurant, gallery
  * Summer wear → beach, pool party, tropical location
  * Winter wear → cozy cabin, snowy street, mountains
- The person should look happy, confident, and enjoying the moment
- NO other people in the scene - just the subject
- Natural lighting appropriate for the scenario
- The scene should tell a story and evoke aspirational emotions

Composition:
- Full-body portrait showing the complete outfit
- Dynamic, editorial-style composition
- Natural pose that fits the scenario
- High-quality fashion photography aesthetic

Result must look like an authentic lifestyle/editorial photograph.
`

  return [fixedPrompt, fixedPrompt, fixedPrompt]
}

/**
 * Retorna o prompt para geracao de imagens de TENIS/SNEAKERS
 * Nao usa genero pois fotos de pes nao precisam dessa informacao
 */
export function getSneakersPrompt() {
  const fixedPrompt = `
THIS IS AN IMAGE EDITING TASK - NOT IMAGE GENERATION.

IMAGE 01, IMAGE 02, IMAGE 03: The EXACT SAME photo of feet/legs (reference photo to edit)
IMAGE 04: Photo of sneakers/shoes (product to add)

CRITICAL TASK:
Return IMAGE 01 with the sneakers from IMAGE 04 replacing any existing footwear or added to bare feet. DO NOT generate a new photo. EDIT the original photo by changing/adding the sneakers only.

WHAT MUST STAY EXACTLY THE SAME (DO NOT CHANGE):
- The EXACT original photo from IMAGE 01 - same pixels, same everything
- Same background - do not change or blur it
- Same lighting and shadows
- Same leg/feet pose and position
- Same skin tone and texture
- Same pants/clothing visible
- Same image quality and resolution
- Same framing and composition
- EVERYTHING except the footwear

HOW TO ADD THE SNEAKERS:
- Take the sneakers from IMAGE 04 and place them on the feet in IMAGE 01
- Scale sneakers to fit the feet size naturally
- Position sneakers matching the exact foot angle and perspective
- Add realistic shadow beneath the sneakers on the ground
- Add realistic material texture and lighting reflections
- Laces, soles, logos, and all details should be visible and realistic
- Sneakers should look naturally worn, not floating
- If original photo shows bare feet, add sneakers naturally
- If original photo shows other shoes, replace them with the sneakers

SNEAKERS POSITIONING RULES:
- Match the exact foot position from IMAGE 01
- Maintain proper perspective (if feet are angled, sneakers follow same angle)
- Sneakers should interact naturally with the ground/surface
- Add appropriate shadow and depth
- Both feet should have matching sneakers (left and right)

OUTPUT REQUIREMENTS:
- High resolution, sharp output
- The result should look like the ORIGINAL PHOTO with sneakers photoshopped on
- NOT a newly generated image
- Legs/feet position must be 100% identical to IMAGE 01
- Sneakers must look realistically worn

Think of this as Photoshop: take IMAGE 01, add/replace sneakers from IMAGE 04, output the edited photo.
`

  return [fixedPrompt, fixedPrompt, fixedPrompt]
}

/**
 * Retorna o prompt para geracao de imagens de MOVEIS
 * Coloca movel no ambiente/comodo do usuario
 * @param {object} dimensions - { width, height, depth } em cm
 */
export function getFurniturePrompt(dimensions) {
  const { width = null, height = null, depth = null } = dimensions || {}

  // Monta secao de dimensoes apenas se alguma foi fornecida
  const hasDimensions = width || height || depth
  const dimensionsSection = hasDimensions ? `
FURNITURE DIMENSIONS (use for correct scaling):
${width ? `- Width: ${width}cm` : ''}
${height ? `- Height: ${height}cm` : ''}
${depth ? `- Depth: ${depth}cm` : ''}

Use these measurements to scale the furniture correctly relative to standard room elements:
- Standard door height: 210cm
- Standard ceiling height: 250-280cm
- Standard sofa seat height: 45cm
- Standard dining table height: 75cm
- Standard chair seat height: 45cm
` : ''

  const fixedPrompt = `
THIS IS AN EDITING TASK. YOU MUST NOT GENERATE A NEW IMAGE.
YOU MUST PRESERVE THE ORIGINAL ROOM IMAGE EXACTLY AS IS.

INPUT:
IMAGE 01, 02, 03: The user's room (REFERENCE).
IMAGE 04: The furniture product (OBJECT_TO_ADD).

TASK:
Composite the furniture (IMAGE 04) into the room (IMAGE 01).

STRICT CONSTRAINTS (DO NOT BREAK):
1.  **PRESERVE THE ORIGINAL ROOM**: Use the EXACT pixels of IMAGE 01 for the background, walls, floor, and lighting. Do NOT hallucinations or regenerate the room.
2.  **NO STYLE TRANSFER**: Do not change the style, color, or texture of the existing room.
3.  **SCALE & PERSPECTIVE**: Place the furniture (IMAGE 04) in a realistic scale guided by:
    ${dimensionsSection}
    - Match the camera angle and perspective of the room.
4.  **INTEGRATION**: Add realistic shadows on the floor/wall where the furniture sits. Match the lighting direction of the room.

OUTPUT:
Retorne IMAGE 01 with ONLY the furniture added.
`

  return [fixedPrompt, fixedPrompt, fixedPrompt]
}
