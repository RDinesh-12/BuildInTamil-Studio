# Blender MCPs & 3D Grease Pencil Sketch Workflow — BuildInTamil Studio

## Verified Master Blender MCP Servers on GitHub

If you want to control **Blender 5.2 LTS** live via natural language / agent MCP tools inside Antigravity / Cursor / Claude Desktop, these are the best public GitHub repositories:

1. **[`sandraschi/blender-mcp`](https://github.com/sandraschi/blender-mcp)** *(Best for Grease Pencil + Animation + VSE!)*
   - Built with **FastMCP** for both live and headless Blender automation.
   - Includes dedicated Grease Pencil stroke/data automation tools alongside Video Sequence Editor (VSE) and batch scene operations.
2. **[`ahujasid/mcp-for-blender`](https://github.com/ahujasid/mcp-for-blender)** *(Formerly `blender-mcp` — Most Widely Adopted Live Socket Bridge!)*
   - Connects directly to a live Blender viewport via addon socket + exposes full **`execute_blender_code`** Python (`bpy`) tooling (allowing full Grease Pencil v3 scripts inside Blender 4.x / 5.x).
3. **[`djeada/blender-mcp-server`](https://github.com/djeada/blender-mcp-server)** & **[`scenario-labs/blender-plugin`](https://github.com/scenario-labs/blender-plugin)**
   - General scene/material/camera setup & AI-assisted blockout/texturing workflows.
4. **Grease Pencil v3 Python Scripting References:**
   - [`scenario-labs/skills` (Grease Pencil Skill)](https://github.com/scenario-labs/skills)
   - [`njanakiev / Blender Grease Pencil Drawing Gist`](https://gist.github.com/njanakiev) & [`blender8r / GP Python Gists`](https://gist.github.com/blender8r/4688b3f05640737236c856bc7df47bee)

> **Why We Also Built `blender_ep03b_sketch_studio.py` Natively Here:**
> Blender `5.2.1 LTS` is already installed on your PC (`C:\Program Files\Blender Foundation\Blender 5.2\blender.exe`), so [`blender_ep03b_sketch_studio.py`](blender_ep03b_sketch_studio.py) executes directly against Blender `5.2`'s rewritten **GPv3 API** (`bpy.data.grease_pencils`, `frame.drawing.add_strokes()`, `stroke.points[i].position`, `'LINEART'`, `'GREASE_PENCIL_NOISE'`), saving an editable `.blend` project ([`Ep03B_SketchStudio.blend`](Ep03B_SketchStudio.blend)) without any extra setup or AI video credits.

---

## Solar-Panel Sketch Environment Reference Style Applied to Ep.03B

Instead of flat 2D slides, [`Ep03B_SketchStudio.blend`](Ep03B_SketchStudio.blend) recreates the clean 3D architectural blueprint aesthetic:
- **Procedural 3D Drafting Floor:** Perspective cyan architectural grid tiles (`ShaderNodeTexBrick`) that properly occlude under desks and feet.
- **LineArt Ink & Hand-Drawn Pencil Boil:** Every 3D console, copper heatsink, desk, van, palm tree, and brass metronome gets `'LINEART'` ink outlines paired with `'GREASE_PENCIL_NOISE'` organic sketch motion on the `Arjun`, `Karthik`, and `NotRexed` stickmen.
- **Dynamic Camera Sweeps Across `4` 3D Bays:** Continuous 3D pans and zooms across Zone 1 (*Overheating Desk -> 15cm Rescue*), Zone 2 (*PS5 105C Liquid Metal Die* + *Xbox Dust PSU*), Zone 3 (*15yo Project Leonida DMCA Torus Shockwave*), and Zone 4 (*Quick Resume Metronomes* + *Tropical Storm Van & Phone Fix*).

---

## 1-Click Render + `Arjun & Karthik` Tanglish Dub (`1` API Call)

```powershell
# Renders Blender 5.2 animation (or reuses Ep03B_BlenderSketch_1080p.mp4), adds 1-call Gemini TTS,
# and overlays the live voice-reactive ARJUN/KARTHIK host pill:
.\Ep03B_GTA6_Thermal_Patch1003\build_gta6_blender.ps1
```
