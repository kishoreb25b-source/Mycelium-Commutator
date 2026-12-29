# Mycelium Commutator — Phase 1 Game Design Document

## 1. High-Level Concept
- **Title:** Mycelium Commutator
- **Genre:** 2D Puzzle-Action / Signal-Routing Platformer
- **Theme:** Bioluminescent subterranean fungal network meets electromechanical signal switching.
- **Elevator Pitch:** Play as a sentient Spore-Node navigating a decaying underground root-web. Route bio-electric pulses across living mycelium, flip organic commutators to redirect energy, and phase-dash between distant nodes to reawaken the Great Canopy before the Blight silences the forest forever.

---

## 2. Story & Worldbuilding
Deep beneath the **Verdant Spire**, an ancient super-organism—the **Mycelial Mind**—connects every tree, root, and creature through a living bio-electric network. For centuries, **Commutators** (crystalline fungal junctions) balanced nutrient and signal flow across the subterranean strata.

A creeping corruption known as the **Ash Blight** has severed the main trunks, scrambling the commutators and draining the network's bioluminescence. You awaken as **Kip**, a nascent **Pulse-Spore** carrying the last pure spark of the Canopy. Your mission is to traverse five subterranean strata, repair and re-route the living circuits, and restore the **Grand Commutator** at the heart of the root-system.

---

## 3. Core Gameplay & Controls
### Core Loop
1. **Observe:** Survey the chamber's severed mycelium strands, locked gates, and blight hazards.
2. **Route & Switch:** Activate or rotate **Commutator Nodes** to redirect bio-electric pulses toward dormant **Root-Locks** and **Relay Blooms**.
3. **Traverse:** Move, jump, and **Spore-Dash** through active mycelial conduits to reach isolated platforms.
4. **Synchronize:** Power all target **Anchor Blooms** in the chamber to open the exit spore-gate.

### Controls (Keyboard / Gamepad)
- **Move:** `A / D` or `Left / Right`
- **Jump:** `Space` or `W`
- **Spore-Dash (Conduit Phase):** `Shift` or `J` — Dash instantaneously along any connected, powered mycelium strand or short-range through air.
- **Interact / Flip Commutator:** `E` or `K` — Toggle or rotate a nearby Commutator Node.
- **Pulse Emit:** `Q` or `L` — Release a bio-electric pulse from Kip's core to jumpstart dormant circuits.

---

## 4. Core Mechanics
1. **Mycelial Conduits:** Living bioluminescent threads that carry bio-electric pulses. Unpowered strands are dim; powered strands glow cyan/emerald and allow **Spore-Dashing** along their length.
2. **Commutator Nodes:**
   - **Binary Switch:** Toggles signal flow between Path A and Path B.
   - **Rotary Junction:** Rotates 90° per interaction to align input and output ports.
   - **Splitter:** Divides one incoming pulse into two weaker outputs (requires a **Boost Bloom** to restore full strength).
3. **Spore-Dash:**
   - Kip can dash a short distance in 8 directions.
   - Entering a **powered** mycelium strand while dashing converts the dash into a high-speed **Conduit Zip**, carrying Kip along the entire wire regardless of distance or gravity.
4. **Bio-Charge (Energy):**
   - Emitting pulses and dashing in mid-air consume **Bio-Charge**.
   - Standing on powered mycelium or touching **Dew Pods** rapidly recharges Bio-Charge.
5. **Hazards:**
   - **Ash Blight Pools:** Drain Bio-Charge on contact and sever unshielded strands.
   - **Static Thorns:** Rhythmic obstacles that pulse with corrupted energy; require timed Spore-Dashes to pass.
   - **Overload:** Routing two opposing pulses into a single unbuffered node triggers a brief stun and resets the local circuit.

---

## 5. Five-Level Progression

### Level 1: The Whispering Humus (Tutorial)
- **Setting:** Shallow topsoil, soft amber roots, gentle bioluminescence.
- **New Mechanics:** Basic movement, jumping, **Pulse Emit**, and **Binary Switch** commutators.
- **Objective:** Power 2 Anchor Blooms to open the first Root-Gate.
- **Design Focus:** Teach the player how pulses travel along mycelium and how flipping a commutator redirects energy.

### Level 2: Conduit Currents
- **Setting:** Damp limestone caverns with hanging root-bridges.
- **New Mechanics:** **Spore-Dash** and **Conduit Zip** traversal.
- **Objective:** Route power to a high-ceiling relay, then Spore-Dash into the powered strand to zip across a wide chasm.
- **Design Focus:** Combine puzzle-solving (routing) with platforming (using the newly powered wire as a traversal highway).

### Level 3: The Rotary Nexus
- **Setting:** Geode-lined fungal chambers with crystalline junctions.
- **New Mechanics:** **Rotary Junctions** (4-way directional switching) and **Ash Blight Pools**.
- **Objective:** Align three Rotary Junctions in sequence to bypass blight-corrupted paths and power 3 Anchor Blooms.
- **Design Focus:** Multi-step spatial routing where changing one junction affects downstream paths.

### Level 4: Split-Signal Depths
- **Setting:** Deep, dark abyssal roots lit only by active circuits.
- **New Mechanics:** **Splitters**, **Boost Blooms**, and **Static Thorns**.
- **Objective:** Split a single main pulse into two branches, amplify both through Boost Blooms, and time Conduit Zips past Static Thorns.
- **Design Focus:** Resource/signal management combined with rhythmic precision platforming.

### Level 5: Heart of the Grand Commutator (Finale)
- **Setting:** The colossal subterranean core of the Verdant Spire.
- **New Mechanics:** All mechanics combined + **Blight Surge** (periodic waves that temporarily invert commutators if not shielded).
- **Objective:** Synchronize 4 massive **Canopy Relays** simultaneously by routing power through a central 4-way commutator hub, then Conduit Zip to the Crown Core.
- **Climax:** Restoring the Grand Commutator triggers a chain reaction of bioluminescence ascending to the surface, cleansing the Ash Blight.

---

## 6. Visual & Audio Direction
- **Visual Style:** Crisp 2D pixel-art or clean vector silhouettes against deep subterranean purples/indigos, contrasted with vibrant cyan, emerald, and warm amber bioluminescence.
- **Audio:** Ambient underground chimes, organic synth pads that swell in harmony as more Anchor Blooms are powered, and tactile click/hum feedback when flipping commutators.

---

## 7. Phase 1 Deliverables & Next Steps
- [x] Define core story, worldbuilding, and character (Kip).
- [x] Define controls, core loop, and 5 primary mechanics.
- [x] Outline 5-level progression curve.
- [ ] **Phase 2:** Prototype core movement, Spore-Dash, and basic Commutator node switching in-engine.
