# Validation status
- JavaScript syntax checked.
- 1,753 numerical assertions passed: analytic single rectangular barrier, threshold and free limits, current conservation, continuity of ψ and ψ′, FFT inversion, free packet group velocity, normalized packet mass, seeded detector edge cases.
- Packet benchmark (E=2, V=4, width=1, σ=3, single barrier, t=19.2): coarse right probability 0.21702091125958, momentum-weighted reference 0.21676034923768758, outer-domain probability 0.00011456021761751334. Refined right probability 0.21685963142472503. Both differences from coarse are <0.005 absolute. This is a single numerical benchmark, not a general error bound.
- DOM/canvas stub smoke tests passed in all three experiment modes (detector, resonance search, wave-packet step, reset, geometry, reference, blind mode, export paths). Rendering/browser validation separate.
- Physical experiment validation not performed.
