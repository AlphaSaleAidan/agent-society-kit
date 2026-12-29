# Photo clip tour playbook

For a property page (a tower, a block of flats, a villa, a campus) that must look like a real photograph, yet still let a
visitor point at a floor, see it lift open, and watch a short turn-around. Live 3D in the browser rarely looks real enough;
a still photo can't be clicked. This method keeps both: the picture is a photo, and everything clickable on it is drawn from
the same camera that framed it.

The one idea to hold on to: **the camera never moves between steps.** The 3D scene decides the framing once. The AI pass only
changes light and surfaces. The floor outlines are projected from that same camera, so they still line up with the photo.

## Plan template
```markdown
# photo-clip-tour: <property>
the owner's ask (verbatim, date): > ...
Goal: <who looks at it, on what screen, what they must be able to do: pick a floor, see a unit, watch the turn-around>
Sources: <where every measure comes from: drawings, a brochure, a site visit; one line each>
Spend cap: <N image / video generations or $N> | approved by the owner <date>
Done when:
- [ ] guide frame from the fixed camera, surroundings included | proof: frames/guide.png + camera.json
- [ ] photo pass picked from a small batch; edges still on the guide | proof: frames/photo.png + overlay check image
- [ ] every floor outline lines up with the photo within a few pixels | proof: shots/outline-check.png
- [ ] hover, pick, lift and turn-around work at 1440 and 390 wide | proof: shots/1440-*.png, shots/390-*.png, clip.mp4
- [ ] spend log matches the account balance change | proof: spend-log.md
```

## Steps
1. **Model it plainly, with what surrounds it.** Build the building at true size in your 3D tool (Blender, three.js) and
   note where every number came from. Add the ground, roads, trees and the nearest neighbours. Whatever is missing from the
   frame, the image model will invent, and invented parts pull the picture away from the camera.
2. **Fix one camera.** Level, no roll, a normal lens, 16:9, a wide render (2000 px or more). Save its position, target and
   lens to `camera.json`. Every later step reads this file; nobody nudges the camera by hand after this.
3. **Render a guide frame.** Plain daylight is fine. It needs clean edges and the right layout, not good looks.
4. **Photo pass.** Use an image-edit model that keeps the composition of its input. Give it the guide frame as the only
   picture. Write the prompt fresh for each job, in this order: keep the exact camera and framing; list what must not change
   (outline, height, floor count, balcony lines, neighbours, roads); one lighting setup (time of day, sky, sun side);
   materials in a few words each; "a real photograph, no text, no logos, no people". Run a small batch (3 or 4), measure
   what the first try cost before running the rest, then pick the one that stays truest to the guide.
5. **Check the fit.** Lay the guide's edges over the photo (a difference or edge overlay). If the roofline or floor lines
   drifted, try again or pick another take. Do not fix drift by moving outlines by hand.
6. **Project the floors.** From the 3D model, project each floor's outline through `camera.json` into image pixels and
   save them as polygons (SVG or JSON). These are the hover and click areas.
7. **Lift and cutaway.** For the "floors lift open" moment, render the lifted state from the same camera, give it the same
   photo pass with the same prompt, and cross-fade or step between the two. A cutaway is the same trick with the facade
   hidden on one floor.
8. **Turn-around.** Render a short orbit from the model, pass a start and an end frame through an image-to-video model if
   you need it to look photographic, and keep the clip short. Check the first and last frames still match the stills.
9. **Build the page.** The photo is the background image; the polygons sit over it in an SVG with the same view box, so they
   scale with it. Hover shows the floor's name and what is free; a tap on a phone does the same. Prove it with screenshots
   at 1440 and 390 wide and a short screen recording.

## Quality bar
- The photo passes a "is this a real photo?" look from someone who did not make it.
- Outlines sit on the floors they name, at both widths, with no visible offset.
- No made-up claims: unit counts, prices and dates come from the owner's sources or are left out.

## Do / don't
- Do keep every render, take and prompt in dated folders; never overwrite the guide frame.
- Do stop at the spend cap and ask, with what you have so far.
- Don't let the image model change the building's shape to make a nicer picture; the outline must stay true.
- Don't trace floor outlines on the photo by eye; project them from the camera.
