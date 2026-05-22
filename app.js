// --- CUSTOM CURSOR LOGIC ---
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let cursorX = mouseX;
let cursorY = mouseY;
let followerX = mouseX;
let followerY = mouseY;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

// Animation loop for spring physics custom cursor
function animateCursor() {
  // Lerp for inner cursor (fast follow)
  cursorX += (mouseX - cursorX) * 0.25;
  cursorY += (mouseY - cursorY) * 0.25;
  cursor.style.left = `${cursorX}px`;
  cursor.style.top = `${cursorY}px`;

  // Lerp for outer circle follower (slower smooth follow)
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  follower.style.left = `${followerX}px`;
  follower.style.top = `${followerY}px`;

  requestAnimationFrame(animateCursor);
}
animateCursor();

// Custom cursor hover states for interactive elements
const hoverTriggers = document.querySelectorAll('.cursor-hover-trigger');
hoverTriggers.forEach(trigger => {
  trigger.addEventListener('mouseenter', () => {
    document.body.classList.add('cursor-hovered');
  });
  trigger.addEventListener('mouseleave', () => {
    document.body.classList.remove('cursor-hovered');
  });
});


// --- PORTRAIT GRID COORDINATES HOVER EFFECT ---
const portraitFrame = document.querySelector('.hero-visual-frame');
const coordLabel = document.getElementById('coord-label');

if (portraitFrame && coordLabel) {
  portraitFrame.addEventListener('mousemove', (e) => {
    const rect = portraitFrame.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within the element
    const y = e.clientY - rect.top;  // y position within the element
    
    // Convert to percentages or custom coordinate values
    const xPercent = ((x / rect.width) * 100).toFixed(1);
    const yPercent = ((y / rect.height) * 100).toFixed(1);
    
    // Generate playful financial/economic analysis markers based on cursor position
    const vnIndexMock = (1200 + (x / rect.width) * 80).toFixed(2);
    const gdpGrowthMock = (5.5 + (y / rect.height) * 2.5).toFixed(2);
    
    coordLabel.textContent = `VNIndex: ${vnIndexMock} / GDP: +${gdpGrowthMock}%`;
  });
}

// --- INTERACTIVE ECONOMIC & POLICY SIMULATOR ---
const sliderRate = document.getElementById('slider-rate');
const sliderInflation = document.getElementById('slider-inflation');
const sliderFdi = document.getElementById('slider-fdi');

const rateInd = document.getElementById('rate-ind');
const inflationInd = document.getElementById('inflation-ind');
const fdiInd = document.getElementById('fdi-ind');

const gdpVal = document.getElementById('gdp-val');
const vnindexVal = document.getElementById('vnindex-val');
const trendVal = document.getElementById('trend-val');

const chartPathGdp = document.getElementById('chart-path-gdp');
const chartPathVnindex = document.getElementById('chart-path-vnindex');

// High-fidelity seed waves for stock/economic visual simulation
const vnSeeds = [0.15, 0.35, 0.22, 0.48, 0.32, 0.65, 0.52, 0.78, 0.68];
const gdpSeeds = [0.38, 0.42, 0.35, 0.55, 0.46, 0.62, 0.58, 0.68, 0.62];

const svgHeight = 240;
const svgPadding = 40;
const svgRangeY = svgHeight - 2 * svgPadding;

// Morph seed wave point towards target percent endpoint
function calculateMorphedY(seeds, targetPercent, i, totalPoints) {
  const lastIndex = totalPoints - 1;
  const seedLast = seeds[lastIndex];
  // Calculate intermediate morphed value guided by endpoint target
  const morphed = seeds[i] + (targetPercent - seedLast) * (i / lastIndex);
  // Map 0-1 to SVG height (higher value is closer to top, so lower Y coord)
  return svgHeight - (svgPadding + morphed * svgRangeY);
}

// Draw smooth Cubic Bezier path through a list of coordinate points
function generateSmoothBezierPath(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x},${points[0].y}`;
  const dx = 50; // Visual curve smoothing control (half of 100px segment step)
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    d += ` C ${p0.x + dx},${p0.y} ${p1.x - dx},${p1.y} ${p1.x},${p1.y}`;
  }
  return d;
}

// Main recalculation algorithm for economic variables
function updateSimulator() {
  if (!sliderRate || !sliderInflation || !sliderFdi) return;

  const rate = parseFloat(sliderRate.value);
  const inflation = parseFloat(sliderInflation.value);
  const fdi = parseFloat(sliderFdi.value);

  // Update slider numerical labels
  rateInd.textContent = `${rate.toFixed(1)}%`;
  inflationInd.textContent = `${inflation.toFixed(1)}%`;
  fdiInd.textContent = `${fdi.toFixed(0)}B USD`;

  // 1. Calculate Forecasted GDP Growth (Target: 4.0% - 8.0%)
  // Base GDP: 6.2%
  // Interest rate impact: too high rate slows growth
  let gdp = 6.2;
  gdp -= 0.20 * (rate - 4.5);
  // Inflation impact: optimal inflation is around 3.5%
  gdp -= 0.18 * Math.pow(inflation - 3.5, 2);
  // FDI impact: positive contribution
  gdp += 0.05 * (fdi - 35);
  // Introduce a slight dynamic wave so UI reacts organically
  gdp += 0.06 * Math.sin(rate * 1.5 + fdi * 0.2);
  gdp = Math.max(4.0, Math.min(8.0, gdp));

  // Update GDP label
  gdpVal.textContent = `+${gdp.toFixed(2)}%`;

  // 2. Calculate VN-Index Target (Target: 950 - 1,580)
  // Base Index: 1250
  // Interest rate: huge impact on market liquidity
  let vnIndex = 1250;
  vnIndex -= 68 * (rate - 4.5);
  // Inflation: extreme inflation is negative, deflation is also bad
  vnIndex -= 48 * Math.pow(inflation - 3.5, 2);
  // FDI: high correlation with capital flows
  vnIndex += 7.2 * (fdi - 35);
  // Clamp boundaries
  vnIndex = Math.max(950, Math.min(1580, vnIndex));
  const finalVn = Math.round(vnIndex);

  // Update VN-Index label
  vnindexVal.textContent = finalVn.toLocaleString('vi-VN');

  // 3. Define market sentiment badges
  let trend = 'SIDEWAYS';
  trendVal.className = 'out-value-badge'; // Reset classes
  
  if (finalVn >= 1420) {
    trend = 'STRONG BULLISH';
    trendVal.classList.add('strong-bullish');
  } else if (finalVn >= 1230) {
    trend = 'BULLISH';
    trendVal.classList.add('bullish');
  } else if (finalVn >= 1120) {
    trend = 'SIDEWAYS';
    trendVal.classList.add('sideways');
  } else if (finalVn >= 1020) {
    trend = 'BEARISH';
    trendVal.classList.add('bearish');
  } else {
    trend = 'STRONG BEARISH';
    trendVal.classList.add('strong-bearish');
  }
  trendVal.textContent = trend;

  // 4. Transform SVG Chart Paths
  // Convert current outputs into normalized percentages (0.0 to 1.0)
  const gdpPercent = (gdp - 4.0) / (8.0 - 4.0);
  const vnPercent = (vnIndex - 950) / (1580 - 950);

  const gdpPoints = [];
  const vnPoints = [];
  const pointsCount = 9;
  const stepX = 800 / (pointsCount - 1);

  for (let i = 0; i < pointsCount; i++) {
    gdpPoints.push({
      x: i * stepX,
      y: calculateMorphedY(gdpSeeds, gdpPercent, i, pointsCount)
    });
    vnPoints.push({
      x: i * stepX,
      y: calculateMorphedY(vnSeeds, vnPercent, i, pointsCount)
    });
  }

  // Draw smooth curves
  chartPathGdp.setAttribute('d', generateSmoothBezierPath(gdpPoints));
  chartPathVnindex.setAttribute('d', generateSmoothBezierPath(vnPoints));
}

// Bind input event listeners for real-time recalculation
if (sliderRate && sliderInflation && sliderFdi) {
  [sliderRate, sliderInflation, sliderFdi].forEach(slider => {
    slider.addEventListener('input', updateSimulator);
  });
  // Execute once initially to populate correct graph lines on load
  updateSimulator();
}


// --- DYNAMIC GEOMETRIC SCROLL REVEALS ---
const revealElements = document.querySelectorAll(
  '.profile-section, .experience-section, .skills-section, .simulator-section, .contact-section, .reveal-text, .edu-card, .timeline-item'
);

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => {
    el.classList.add('reveal-init');
    revealObserver.observe(el);
  });
} else {
  // Fallback for older browsers
  revealElements.forEach(el => el.classList.add('revealed'));
}
