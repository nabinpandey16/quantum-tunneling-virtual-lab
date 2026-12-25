# Quantum Tunneling Virtual Laboratory

**Nabin Pandey — B.Sc. Physics, Tri-Chandra Multiple Campus, Tribhuvan University, Nepal**

I am building interactive physics laboratories to help students connect theory with experiments, even when access to physical laboratory equipment is limited. This simulation lets students explore quantum tunneling, coherent resonances and time-dependent quantum dynamics through an independently implemented one-dimensional Schrödinger model.

**Live laboratory:** https://nabinpandey16.github.io/quantum-tunneling-virtual-lab/

## Experiments
- **Single barrier:** below-, at- and above-barrier transmission, reflection, wavefunction components, relative density, leading evanescent exponential and classical comparison.
- **Double barrier:** resonant transmission, quasi-bound well density, energy/separation spectrum and interactive parameter map. Local sampled peaks can be refined, but narrow resonances can be missed.
- **Time-dependent packet:** evolve a normalized Gaussian wave packet with a split-operator FFT, pause, step, zoom and compare two grid resolutions. Regional probability and boundary mass are displayed.
- **Virtual detection:** seeded independent Bernoulli trials using exact stationary transmission; Wilson 95% binomial intervals. Simulated data, not measurements.
- Guided inquiry, blind mode, comparison spectrum, CSV and lab-notes export. The notebook retains records across experiment modes; changing parameters resets the packet or invalidates the previous detection run.

## Run
Open `index.html` in a modern browser. No installed frontend dependencies or internet required. The static site also works with GitHub Pages. The numerical model is in model.js; app.js contains the interface.

## Model and units
The dimensionless Hamiltonian is H = −∂²/∂x² + V, with i∂ψ/∂t = Hψ. Choose length ℓ and energy E₀ = ℏ²/(2mℓ²); time unit ℏ/E₀. For an electron and ℓ = 1 nm, E₀ ≈ 0.0381 eV and the time unit ≈ 17.3 fs. All controls use scaled units, not SI or electron-volts directly.

### Stationary scattering
For a uniform segment of length d, q = E−V. The real propagation matrix in (ψ, ψ′) has entries [cos(kd), sin(kd)/k; −k sin(kd), cos(kd)] for q>0, k=√q, with hyperbolic functions and positive lower-left entry for q<0. At q=0 its limit is [1,d;0,1]. Multiply matrices across segments, use unit incident amplitude, and match the outgoing right lead. Equal lead potentials imply T=|t|² and R=|r|², with current conservation R+T=1. The stationary density is relative to the incident amplitude; it is not normalized as an integral probability. For one below-barrier rectangle the exact result is T=[1+V² sinh²(√(V−E)a)/(4E(V−E))]⁻¹. The leading exponential exp(−2κa) omits prefactors and is not exact. At E=V the expression has a finite analytic limit.

### Wave packet
The symmetric split step is exp(−iVΔt/2) FFT⁻¹ exp(−ik²Δt) FFT exp(−iVΔt/2). Domain [−80,80), periodic FFT grid, 2048 points at Δt=0.008 or 4096 at Δt=0.004. Potential grid values are cell averages to reduce barrier-edge alignment error. Initial packet is centered at −22 with density standard deviation σ and central k=√E. It is normalized on the grid. The predicted asymptotic right probability is the weighted sum of exact T(k²) over the initial positive momenta, with all spectral weights normalized. It is approximate because the initial packet is not perfectly separated from the potential and has finite bandwidth. Negative/zero k weight is reported. Regional probabilities are time-dependent spatial integrals, not asymptotic R and T until scattering separates. We stop when probability in outer 10 units exceeds 0.001 or t>90, to reduce periodic wrap-around; the boundary threshold is a heuristic rather than an exact error bound.

### Detectors and interpretation
Independent Bernoulli sampling models repeated measurements of an identical incident stationary state, not real electron detection or a single packet measurement. Wilson intervals quantify trial sampling only, not systematic or numerical uncertainty; the random stream is reproducible if the same seed and same sequence of trials are used. The interface hides theoretical numeric answers and spectra in blind mode, but it is an educational mode, not a secure assessment system.

Limitations: nonrelativistic 1D, coherent, real rectangular potential and equal free leads; no decoherence, inelastic processes, material electronic structure, actual apparatus, physical calibration, or real experiment. A fixed energy sampling grid cannot guarantee all resonances are resolved. Grid refinement and norm/edge diagnostics are useful but are not universal error bounds.

## Validation
```sh
node test-model.js
node test-ui-runtime.js
```
The model suite independently compares stationary single-barrier scattering against the closed form, checks flux conservation, matches wavefunction and derivative at interfaces, checks FFT round trip and wave-packet free propagation, and compares a default packet benchmark to the spectral reference and grid refinement. The UI test uses DOM/canvas stubs and is not a browser-layout test. See VALIDATION.md for actual status.

## Research sources
- OpenStax, [University Physics Vol. 3, §7.6: Quantum tunneling](https://openstax.org/books/university-physics-volume-3/pages/7-6-the-quantum-tunneling-of-particles-through-potential-barriers).
- Jin and Shi, [Coherent transport and resonant double-barrier model](https://www.math.umd.edu/~tadmor/ki_net/pubs/files/FRG-2008-Jin-Shi.coherentmodel.pdf) — resonance motivation, not the same rectangular model implementation.
- Schram et al., [Wavefunction simulation and split-operator FFT exposition](https://ciqm.harvard.edu/uploads/2/3/3/4/23349210/schram2019.pdf).
- PhysPort, [Using simulations and demonstrations effectively](https://www.physport.org/fti/recommendations/Entry.cfm?ID=147996).

## Acknowledgement
This is my independent educational project, developed with OpenAI ChatGPT assistance for research, implementation, documentation and numerical validation. It is not an official university laboratory or a replacement for physical or computational physics coursework. Classroom and physical validation remain future work.
