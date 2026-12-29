# Exercise clips

Source of `public/media/moves/*.mp4` and `*.jpg`: a 3D woman whose working muscles light up (red: main, orange: helpers). Each file in `exercises/` describes one exercise by its key poses.

Needs [Blender 5.2 LTS](https://www.blender.org/download/lts/) and the free [MPFB](https://extensions.blender.org/add-ons/mpfb/) add-on (its body model is CC0).

```
blender -b --python build.py                                               # once: makes char.blend (not in git)
blender -b --python anim.py -- exercises/ID.py --sheet  --out out          # picture of every pose, plus floor contact
blender -b --python anim.py -- exercises/ID.py --motion --out out          # checks every frame for jumps
blender -b --python anim.py -- exercises/ID.py --video  --out ../../public/media/moves
blender -b --python anim.py -- exercises/ID.py --still max --out ../../public/media/moves   # poster
```

A new exercise also needs its id in `CLIPS` in `src/lib/media.ts`.

## File format: see exercises/Butt_Lift_Bridge.py and exercises/Goblet_Squat.py
EX = dict(primary=[...], secondary=[...], props=[...], secs=, cam=(azimuth, elevation), keys=[(t, pose), ...], ...)
- First key t=0; the last key eases back to the first at t=1. Repeat a pose at two times to hold it. Motion eases in and out between keys.
- body="mama": the pregnant model, char_mama.blend, made once with `blender -b --python build.py -- --mama` (same skeleton, so poses transfer).
- Muscle names are the keys of `M` in build.py; ".L"/".R" suffix lights one side only (use it when only one side works).
- props: "mat", "dumbbells" (one in each hand), "dumbbell_L"/"dumbbell_R", "dumbbell_both" (one bell upright between both palms; tilt with EX["bell_axis"]).
  mat_at=(x,y), mat_size=(width, length along y; default .72 x 1.95). Mat top is z=.006. The body should lie well inside the mat.
  bench={"at":(x,y),"len":1.2,"w":.30,"h":.44,"rot":0}: a flat bench, long side along y at rot 0. chair={"at":(x,y),"rot":0}: seat .45 high, .44 x .42, backrest on its +y side.
- cam: azimuth 0 = in front, 90 = from her left (+x), 180 = behind, 270 = from her right (azimuths are world, for someone facing -y); elevation 6-20. Framing is automatic and fixed for the clip. frame_also=[(x,y,z)] adds points to keep in view; zoom default 1.
- crop_z=height: closer framing, nothing below that height is kept in view (for neck and arm moves). soft=.015 eases legs and arms into full extension (for fast moves).
- travel=metres: she walks that far towards -y per loop while the floor slides under her; must be a multiple of .26.
- flow=True (or a window such as .04): constant motion without stops at the keys, for circles, jogging, punches, jumps. No breathing is added then.
- act 0..1 in each pose: how hard the primary muscles work, drives the glow (never fully off). For stretches: about .4 entering, 1 at full stretch.

## World and pose
Metres, floor z=0. At rest she stands facing -y, her LEFT is +x, up is +z. She is 1.66 m tall.
- root=(x,y,z): midpoint between the hip joints (.872 standing). OR anchor=("shoulders"|"kneeL"|"ankleR"|"wristL"|any joint name in the printout, (x,y,z)): puts that joint there and the pelvis follows. Use it so that the part resting on the floor cannot slide. For a limb joint, that limb must use joint angles (below), not a target.
- rot=(pitch, yaw, roll) of the pelvis in degrees: pitch + = trunk tips forward (90 = face down with head towards -y, -90 = on her back with head towards +y); yaw + = turns to her left; roll + = tips to her left. Applied roll, then pitch, then yaw.
- spine=(flex, side, twist) total over the whole spine relative to the pelvis: flex + = curl forward (- = arch); side + = lean left; twist + = turn left. head=(flex, side, twist) relative to the chest.
- legL, legR (or legs = both, written for the LEFT and mirrored). Either
  - target: foot=(x,y,z) ANKLE position (.075 standing flat), knee=(direction the knee points), or
  - angles relative to the pelvis: hip=(flexion, abduction, outward rotation), kneeflex=deg. With flexion 90, abduction opens the thigh sideways horizontally.
  - Foot: toes=(world direction the toes point) with optional sole=(world direction the sole faces, default down); or ankle=deg (+ = pointed toes) relative to the shin. toebend=deg bends the toes up (for standing on the ball of the foot: heel up, ankle z about .13-.16, toes direction pointing down, toebend making the toes flat).
- armL, armR (or arms = both, written for the LEFT). Either
  - target: hand=(x,y,z) WRIST position, elbow=(direction the elbow points), or
  - angles relative to the chest: sh=(flexion, abduction, outward rotation), elbowflex=deg.
  - Hand: fingers=(world direction), palm=(world direction the palm faces). Without fingers the hand continues the forearm. grip 0 = open .. 1 = fist (use .75-.85 around a dumbbell handle; .1 for a flat hand).
  - Flat hand on the floor: wrist z about .05-.06, palm=(0,0,-1), fingers horizontal. Dumbbell: the handle runs across the palm; a wrist-to-handle distance is about 9 cm along the fingers direction.
  - shrug=deg raises that shoulder, reach=deg moves the shoulder blade forward (- = pulls it back).
- breath 0..1 widens the ribs and belly by up to 2 cm (for breathing exercises).
- Shared values can go in EX["base"] = {...}; each key overrides them. For alternating sides write out both halves of the loop. Every key must describe a limb the same way (always target or always angles), or it will jump.
- Bone lengths: thigh .39, shin .43, upper arm .245, forearm .21, wrist to fingertips .17, hip to shoulder about .45.

## What the check prints
For each key and each midpoint: lowest point of every body part and joint positions. Rules:
1. Parts on the floor: lowest point between -.025 and +.012 (soft body on a mat may reach -.035). Nothing else below 0. Shoes about 0.
2. No "OUT OF REACH" line. No visible slide of a planted part (compare its position between keys).
3. Knee under 150 degrees of bend, elbow under 145, never bent backwards. Knees track over the toes.
4. The sheet must look right to a coach and match the steps in `src/content/exercises.ts`; the primary muscles face the camera.

## Gym machines
EX["machine"]=f(J,t): returns the machine as a list of parts for the moment t (0..1), placed from her joints J (dictionary of positions: hipL, kneeL, ankleL, toeL, shoulderL, elbowL, wristL, palmL, tipL, head, crown, chest, shoulders, pelvis, and the same with R; hdL/hdR = hand rotation). The number, order, sizes and radii of the parts must be the same at every moment; positions, turns and rod ends may change.
- ("box", centre, (x,y,z) size, colour[, turn]): turn = (rx,ry,rz) degrees, or a 3x3 matrix whose columns are the box's own axes.
- ("rod", from, to, radius, colour): round tube or, when short and thick, a weight plate or pulley. Good for frames, handles, cables, rollers.
- colours: frame, pad, plate, belt, mark, cable, screen (dark or cool), steel, yel (accents and the parts she touches or adjusts), red (stop button).
See exercises/Leg_Press.py. Whatever moves in reality moves: weight stack (box sliding up with the cable), cables (rod from pulley to handle), levers turning round their real pivot, handles following palmL/palmR, rollers on shins, treadmill belt marks, stairs.
Use frame_also=[(x,y,z)] so that the important part of the machine is in the picture. Keep the machine open towards the camera: no post, plate or pad in front of the working muscles, hands or feet.
