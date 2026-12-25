# Validation status
- JavaScript syntax checked.
- 1,753 numerical assertions passed: analytic single rectangular barrier, threshold and free limits, current conservation, continuity of ψ and ψ′, FFT inversion, free packet group velocity, normalized packet mass, seeded detector edge cases.
- Packet benchmark (E=2, V=4, width=1, σ=3, single barrier, t=19.2): coarse right probability 0.21702091125958, momentum-weighted reference 0.21676034923768758, outer-domain probability 0.00011456021761751334. Refined right probability 0.21685963142472503. Both differences from coarse are <0.005 absolute. This is a single numerical benchmark, not a general error bound.
- DOM/canvas stub smoke tests passed in all three experiment modes (detector, resonance search, wave-packet step, reset, geometry, reference, blind mode, export paths). Rendering/browser validation separate.
- Physical experiment validation not performed.

## Live deployment checks
- GitHub Pages deployment succeeded; the published app loaded in desktop Chrome.
- Single-barrier default: T = 11.35%, R = 88.65%; free-particle limit T = 100%; a 1,000-trial synthetic detector sample returned 98 transmissions.
- Double-barrier default: refined resonance at E = 3.037589, with transmission approximately 100% (display-rounded).
- Time-dependent packet: single step and animated evolution worked; pause at t = 3.176 displayed norm = 1 and outer-domain probability 1.355e-10. Reset, record, mode switching, and guided-mode toggle worked.
- No application console errors were observed during the live smoke test. Mobile-browser layout and physical experimental agreement have not been tested.
- Additional randomized numerical stress check: 20,000 double-barrier configurations returned a maximum absolute current-balance error |R + T - 1| of about 2.75e-13.
