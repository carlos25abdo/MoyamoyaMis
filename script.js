/**
 * The Living Brain - Moyamoya Disease Awareness Website
 * Interactive HTML5 Canvas 3D Simulation & UI Handler
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- UI Elements ---
  const htmlEl = document.documentElement;
  const bodyEl = document.body;
  const headerEl = document.getElementById('mainHeader');
  const langToggle = document.getElementById('langToggle');
  const startExperienceBtn = document.getElementById('startExperienceBtn');
  const closeExperienceBtn = document.getElementById('closeExperienceBtn');
  const experiencePanel = document.getElementById('experiencePanel');
  const heroContent = document.getElementById('heroContent');
  const scrollIndicator = document.getElementById('scrollIndicator');
  const experienceSection = document.getElementById('experienceSection');

  // Navigation Buttons inside panel
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const panelStepIndicator = document.getElementById('panelStepIndicator');
  const dotsContainer = document.getElementById('dotsIndicator');

  // Translation labels inside panel
  const stageTitleAr = document.getElementById('stageTitleAr');
  const stageTitleEn = document.getElementById('stageTitleEn');
  const stageDescAr = document.getElementById('stageDescAr');
  const stageDescEn = document.getElementById('stageDescEn');

  // --- State Configuration ---
  let currentLanguage = 'ar'; // Default language is Arabic
  let currentStage = -1; // -1 represents Homepage (Idle)
  let isExperienceActive = false;

  // Language configuration
  langToggle.addEventListener('click', () => {
    if (currentLanguage === 'ar') {
      currentLanguage = 'en';
      htmlEl.setAttribute('lang', 'en');
      htmlEl.setAttribute('dir', 'ltr');
      bodyEl.classList.remove('lang-ar');
      bodyEl.classList.add('lang-en');
    } else {
      currentLanguage = 'ar';
      htmlEl.setAttribute('lang', 'ar');
      htmlEl.setAttribute('dir', 'rtl');
      bodyEl.classList.remove('lang-en');
      bodyEl.classList.add('lang-ar');
    }
  });

  // --- Scroll Effect for Header ---
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      headerEl.classList.add('scrolled');
    } else {
      headerEl.classList.remove('scrolled');
    }
  });

  // --- Stages Copy Data ---
  const stagesData = [
    {
      step: "01 / 06",
      titleAr: "تدفق دم طبيعي",
      titleEn: "Healthy Blood Flow",
      descAr: "تتدفق الدماء بشكل طبيعي وسلس عبر الشرايين الرئيسية المغذية للدماغ، مما يضمن وصول الأكسجين لكافة الخلايا بكفاءة.",
      descEn: "Blood flows smoothly and rapidly through the main arteries, supplying the brain with necessary oxygen and nutrients.",
      theme: "theme-healthy"
    },
    {
      step: "02 / 06",
      titleAr: "بداية تضيق الشرايين",
      titleEn: "Artery Narrowing",
      descAr: "يبدأ الشريان السباتي الباطن وفروعه بالتضيق تدريجيًا، مما يقلل من حجم الدم المتدفق إلى داخل القشرة المخية.",
      descEn: "The main internal carotid artery and its branches begin to narrow, restricting the volume of blood entering the brain.",
      theme: "theme-narrowing"
    },
    {
      step: "03 / 06",
      titleAr: "نقص وصول الدم والأكسجين",
      titleEn: "Reduced Brain Oxygen",
      descAr: "نتيجة لنقص تدفق الدم، تعاني خلايا الدماغ من نقص الأكسجين (الإقفار)، مما يؤدي لظهور أعراض عصبية مؤقتة كالتنميل وصعوبة الكلام.",
      descEn: "As flow decreases, brain tissues experience oxygen deprivation (ischemia), leading to transient neurological warning signs.",
      theme: "theme-reduced-flow"
    },
    {
      step: "04 / 06",
      titleAr: "ظهور أوعية مويا مويا",
      titleEn: "Moyamoya Vessels Appear",
      descAr: "كاستجابة دفاعية، ينمو حول التضيق شبكة كثيفة وهشة من الأوعية الدموية الدقيقة تشبه سحابة الدخان، محاولةً تعويض النقص.",
      descEn: "In response to blockage, the brain grows a delicate, smoky network of fragile capillary-like vessels to bypass the narrowing.",
      theme: "theme-moyamoya"
    },
    {
      step: "05 / 06",
      titleAr: "ارتفاع خطر الجلطات أو النزيف",
      titleEn: "Stroke Risk",
      descAr: "هذه الأوعية الجديدة ضعيفة ورقيقة جدًا، وهي عرضة للانسداد أو الانفجار، مما يرفع من خطر السكتات الدماغية أو النزيف الدماغي المفاجئ.",
      descEn: "The tiny Moyamoya vessels are fragile and prone to rupture or blockage, significantly increasing the risk of strokes or bleeding.",
      theme: "theme-stroke-risk"
    },
    {
      step: "06 / 06",
      titleAr: "جراحة إعادة التروية تمنح الأمل",
      titleEn: "Bypass Surgery Hope",
      descAr: "تقوم جراحة إعادة التروية بربط شريان فروة الرأس السطحي بشرايين الدماغ مباشرة، متجاوزة التضيق لتعيد الحيوية والتروية للدماغ.",
      descEn: "Surgical revascularization grafts a healthy scalp artery to the brain surface, bypasses the narrowing, and restores vibrant blood flow.",
      theme: "theme-bypass"
    }
  ];

  // --- Canvas Setup ---
  const canvas = document.getElementById('brainCanvas');
  const ctx = canvas.getContext('2d');

  let width = canvas.width = canvas.offsetWidth;
  let height = canvas.height = canvas.offsetHeight;

  // Handle Retina displays
  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  // Re-size canvas on window resize
  window.addEventListener('resize', () => {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
  });

  // --- 3D Rotation variables & mouse tracking ---
  let rotationY = 0;
  let rotationX = 0;
  let baseRotationY = 0;
  let targetRotY = 0;
  let targetRotX = 0;

  window.addEventListener('mousemove', (e) => {
    // Mouse movement tilts and rotates the brain
    targetRotY = ((e.clientX - window.innerWidth / 2) / (window.innerWidth / 2)) * 0.8;
    targetRotX = -((e.clientY - window.innerHeight / 2) / (window.innerHeight / 2)) * 0.5;
  });

  // --- Vector Data for Brain Outline ---
  const brainOutline = [
    { x: -0.1, y: -0.9 },   // Top center
    { x: 0.2, y: -0.88 },   // Parietal lobe
    { x: 0.5, y: -0.78 },
    { x: 0.8, y: -0.55 },
    { x: 0.95, y: -0.2 },   // Occipital lobe
    { x: 0.98, y: 0.1 },
    { x: 0.85, y: 0.35 },
    { x: 0.6, y: 0.45 },    // Cerebellum top
    { x: 0.65, y: 0.65 },   // Cerebellum lobe
    { x: 0.5, y: 0.8 },
    { x: 0.3, y: 0.8 },     // Brainstem back
    { x: 0.25, y: 1.0 },    // Brainstem bottom
    { x: 0.1, y: 1.0 },
    { x: 0.08, y: 0.8 },    // Brainstem front
    { x: -0.05, y: 0.72 },
    { x: -0.3, y: 0.75 },   // Temporal lobe bottom
    { x: -0.6, y: 0.68 },
    { x: -0.8, y: 0.5 },    // Temporal pole
    { x: -0.85, y: 0.2 },
    { x: -0.65, y: 0.05 },  // Lateral sulcus indentation
    { x: -0.88, y: -0.15 }, // Frontal pole
    { x: -0.82, y: -0.45 },
    { x: -0.6, y: -0.72 },
    { x: -0.35, y: -0.85 },
  ];

  // --- Generate 3D Brain Wireframe Nodes & Connections ---
  const brain3DNodes = [];
  const brain3DConnections = [];
  const slices = [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45];

  slices.forEach((zVal, sliceIdx) => {
    // Slices contract as they move away from the center plane (z = 0)
    const scaleFactor = Math.sqrt(Math.max(0.05, 1 - zVal * zVal * 2.0));
    const sliceNodes = [];

    brainOutline.forEach((pt) => {
      const angle = Math.atan2(pt.y, pt.x);
      // Gyri/sulci convolutions perturbation
      const folds = 0.05 * Math.sin(angle * 14) * Math.cos(zVal * 4);

      const node = {
        x: pt.x * scaleFactor + Math.cos(angle) * folds,
        y: pt.y * scaleFactor + Math.sin(angle) * folds,
        z: zVal * 0.55
      };

      brain3DNodes.push(node);
      sliceNodes.push(brain3DNodes.length - 1);
    });

    // Connect nodes in a loop within this slice
    for (let i = 0; i < sliceNodes.length; i++) {
      brain3DConnections.push([sliceNodes[i], sliceNodes[(i + 1) % sliceNodes.length]]);
    }
  });

  // Cross-slice connections to form a wireframe mesh
  const numPts = brainOutline.length;
  const slicePairs = [
    [0, 1], [0, 2],
    [1, 3], [2, 4],
    [3, 5], [4, 6]
  ];
  slicePairs.forEach(([s1, s2]) => {
    for (let i = 0; i < numPts; i++) {
      brain3DConnections.push([s1 * numPts + i, s2 * numPts + i]);
    }
  });

  // --- 3D Arteries Paths ---
  const ICA = [
    { x: -0.05, y: 0.8, z: 0.0 },
    { x: -0.05, y: 0.6, z: 0.05 },
    { x: -0.02, y: 0.45, z: 0.03 },
    { x: 0.0, y: 0.35, z: 0.0 }
  ];

  const MCA_main_0 = [
    { x: 0.0, y: 0.35, z: 0.0 },
    { x: -0.12, y: 0.31, z: 0.08 },
    { x: -0.26, y: 0.32, z: 0.15 }
  ];

  const MCA_main_1 = [
    { x: -0.26, y: 0.32, z: 0.15 },
    { x: -0.45, y: 0.28, z: 0.22 }
  ];

  const MCA_main_2 = [
    { x: -0.45, y: 0.28, z: 0.22 },
    { x: -0.6, y: 0.38, z: 0.28 }
  ];

  const MCA_br1 = [
    { x: -0.26, y: 0.32, z: 0.15 },
    { x: -0.38, y: 0.48, z: 0.2 },
    { x: -0.5, y: 0.55, z: 0.25 }
  ];

  const MCA_br2 = [
    { x: -0.45, y: 0.28, z: 0.22 },
    { x: -0.53, y: 0.15, z: 0.26 },
    { x: -0.66, y: 0.1, z: 0.3 }
  ];

  const ACA_main_0 = [
    { x: 0.0, y: 0.35, z: 0.0 },
    { x: -0.07, y: 0.22, z: -0.05 },
    { x: -0.13, y: 0.08, z: -0.08 }
  ];

  const ACA_main_1 = [
    { x: -0.13, y: 0.08, z: -0.08 },
    { x: -0.2, y: -0.1, z: -0.05 }
  ];

  const ACA_main_2 = [
    { x: -0.2, y: -0.1, z: -0.05 },
    { x: -0.16, y: -0.32, z: -0.02 },
    { x: -0.28, y: -0.48, z: -0.05 },
    { x: -0.45, y: -0.58, z: -0.08 }
  ];

  const ACA_br1 = [
    { x: -0.13, y: 0.08, z: -0.08 },
    { x: -0.28, y: 0.0, z: -0.12 },
    { x: -0.46, y: -0.1, z: -0.15 }
  ];

  const ACA_br2 = [
    { x: -0.2, y: -0.1, z: -0.05 },
    { x: -0.35, y: -0.25, z: -0.1 },
    { x: -0.5, y: -0.38, z: -0.12 }
  ];

  const PCA_main_0 = [
    { x: 0.0, y: 0.35, z: 0.0 },
    { x: 0.1, y: 0.38, z: -0.05 },
    { x: 0.25, y: 0.35, z: -0.1 }
  ];

  const PCA_main_1 = [
    { x: 0.25, y: 0.35, z: -0.1 },
    { x: 0.42, y: 0.24, z: -0.15 }
  ];

  const PCA_main_2 = [
    { x: 0.42, y: 0.24, z: -0.15 },
    { x: 0.58, y: 0.28, z: -0.18 },
    { x: 0.72, y: 0.22, z: -0.2 }
  ];

  const PCA_br1 = [
    { x: 0.25, y: 0.35, z: -0.1 },
    { x: 0.36, y: 0.46, z: -0.08 },
    { x: 0.5, y: 0.52, z: -0.05 }
  ];

  const PCA_br2 = [
    { x: 0.42, y: 0.24, z: -0.15 },
    { x: 0.54, y: 0.12, z: -0.12 },
    { x: 0.68, y: -0.05, z: -0.1 }
  ];

  // Concatenate segments to create individual path lists for particles
  const paths = [
    [...ICA, ...MCA_main_0, ...MCA_main_1, ...MCA_main_2],
    [...ICA, ...MCA_main_0, ...MCA_main_1, ...MCA_br2],
    [...ICA, ...MCA_main_0, ...MCA_br1],
    [...ICA, ...ACA_main_0, ...ACA_main_1, ...ACA_main_2],
    [...ICA, ...ACA_main_0, ...ACA_main_1, ...ACA_br2],
    [...ICA, ...ACA_main_0, ...ACA_br1],
    [...ICA, ...PCA_main_0, ...PCA_main_1, ...PCA_main_2],
    [...ICA, ...PCA_main_0, ...PCA_main_1, ...PCA_br2],
    [...ICA, ...PCA_main_0, ...PCA_br1]
  ];

  // --- Bypass Surgery Path ---
  const bypassPath = [
    { x: -0.15, y: 1.05, z: 0.35 },
    { x: -0.32, y: 0.92, z: 0.32 },
    { x: -0.45, y: 0.72, z: 0.28 },
    { x: -0.42, y: 0.45, z: 0.22 },
    { x: -0.26, y: 0.32, z: 0.15 }
  ];

  // Combine bypass with MCA downstream segments for complete bypass flow routes
  const bypassRoutes = [
    [...bypassPath, ...MCA_main_1, ...MCA_main_2],
    [...bypassPath, ...MCA_main_1, ...MCA_br2]
  ];

  // --- Moyamoya Curly Capillary Network Generator ---
  function generateMoyamoyaCapillaries() {
    const caps = [];
    const startX = 0.0;
    const startY = 0.35;
    const startZ = 0.0;

    // Create 30 short, wiggly paths representing collateral smoke vessels
    for (let i = 0; i < 30; i++) {
      const capPath = [];
      let cx = startX;
      let cy = startY;
      let cz = startZ;
      capPath.push({ x: cx, y: cy, z: cz });

      const angle = -Math.PI / 2 + (Math.random() - 0.6) * Math.PI * 0.9;
      const totalSteps = 8 + Math.floor(Math.random() * 8);
      const stepDist = 0.02 + Math.random() * 0.015;
      const zAngle = (Math.random() - 0.5) * Math.PI;

      for (let s = 1; s <= totalSteps; s++) {
        const wiggle = Math.sin(s * 1.5) * 0.09;
        cx += Math.cos(angle + wiggle) * stepDist;
        cy += Math.sin(angle + wiggle) * stepDist;
        cz += Math.sin(zAngle) * stepDist * 0.5;
        capPath.push({ x: cx, y: cy, z: cz });
      }
      caps.push(capPath);
    }
    return caps;
  }
  const moyamoyaPaths = generateMoyamoyaCapillaries();

  // --- 3D Projection Helper ---
  function project3D(x, y, z, scale, dx, dy) {
    // 1. Rotate around Y-axis (Yaw)
    const cosY = Math.cos(rotationY);
    const sinY = Math.sin(rotationY);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    // 2. Rotate around X-axis (Pitch)
    const cosX = Math.cos(rotationX);
    const sinX = Math.sin(rotationX);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    // 3. Perspective calculation (screen at z = -2)
    const perspective = 2.0;
    const scaleProj = perspective / (perspective + z2);

    return {
      x: x1 * scale * scaleProj + dx,
      y: y2 * scale * scaleProj + dy,
      zDepth: z2,
      scaleProj: scaleProj
    };
  }

  // Helper to draw projected lines
  function drawSmoothLinePath3D(ctx, points, scale, dx, dy, startWidth) {
    if (points.length < 2) return;

    const projected = points.map(pt => project3D(pt.x, pt.y, pt.z || 0, scale, dx, dy));

    ctx.beginPath();
    ctx.moveTo(projected[0].x, projected[0].y);

    for (let i = 1; i < projected.length - 1; i++) {
      const xc = (projected[i].x + projected[i + 1].x) / 2;
      const yc = (projected[i].y + projected[i + 1].y) / 2;
      ctx.quadraticCurveTo(projected[i].x, projected[i].y, xc, yc);
    }

    const lastPoint = projected[projected.length - 1];
    ctx.lineTo(lastPoint.x, lastPoint.y);

    const avgScaleProj = projected.reduce((sum, p) => sum + p.scaleProj, 0) / projected.length;
    ctx.lineWidth = startWidth * avgScaleProj;
    ctx.stroke();
  }

  // --- Blood Flow Particle Simulator ---
  class Particle {
    constructor(route, isBypass = false, isMoyamoya = false) {
      this.route = route;
      this.isBypass = isBypass;
      this.isMoyamoya = isMoyamoya;
      this.reset();
      // Distribute particles randomly along their path at the beginning
      this.t = Math.random();
      this.segmentIndex = Math.floor(Math.random() * (this.route.length - 1));
    }

    reset() {
      this.segmentIndex = 0;
      this.t = 0;
      this.speed = 0.01 + Math.random() * 0.01;
      this.size = this.isMoyamoya ? (0.6 + Math.random() * 0.6) : (1.2 + Math.random() * 1.5);
      this.opacity = this.isMoyamoya ? 0.3 + Math.random() * 0.4 : 0.6 + Math.random() * 0.4;

      this.history = [];
      this.historyLen = this.isMoyamoya ? 3 : 6;
    }

    update(simulationSettings) {
      let currentSpeed = this.speed * simulationSettings.globalSpeed;

      // In stenosis stages (2, 3, 4, 5), slow down particles on MCA/ACA paths
      if (simulationSettings.isStenosisActive && !this.isBypass && !this.isMoyamoya) {
        const isMCAorACA = this.route[this.route.length - 1].x < 0;
        if (isMCAorACA) {
          currentSpeed *= simulationSettings.ischemicSpeedModifier;
        }
      }

      this.t += currentSpeed;

      if (this.t >= 1) {
        this.t = 0;
        this.segmentIndex++;
        if (this.segmentIndex >= this.route.length - 1) {
          this.reset();
          return;
        }
      }

      const pA = this.route[this.segmentIndex];
      const pB = this.route[this.segmentIndex + 1];

      const currentPos3D = {
        x: pA.x + (pB.x - pA.x) * this.t,
        y: pA.y + (pB.y - pA.y) * this.t,
        z: (pA.z !== undefined && pB.z !== undefined) ? pA.z + (pB.z - pA.z) * this.t : 0
      };

      this.history.push({ ...currentPos3D });
      if (this.history.length > this.historyLen) {
        this.history.shift();
      }
    }

    draw(ctx, scale, dx, dy, color) {
      if (this.history.length < 2) return;

      const projected = this.history.map(pt => project3D(pt.x, pt.y, pt.z, scale, dx, dy));

      ctx.beginPath();
      ctx.moveTo(projected[0].x, projected[0].y);
      for (let i = 1; i < projected.length; i++) {
        ctx.lineTo(projected[i].x, projected[i].y);
      }
      ctx.strokeStyle = color;

      const avgProj = projected.reduce((sum, p) => sum + p.scaleProj, 0) / projected.length;
      ctx.lineWidth = this.size * avgProj;
      ctx.lineCap = 'round';
      ctx.globalAlpha = Math.max(0.1, Math.min(1.0, this.opacity * avgProj));
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    }
  }

  // --- Initialize Particle Pool ---
  const particles = [];
  const MAX_PARTICLES = 160;

  for (let i = 0; i < MAX_PARTICLES; i++) {
    const route = paths[i % paths.length];
    particles.push(new Particle(route));
  }

  const bypassParticles = [];
  for (let i = 0; i < 40; i++) {
    const route = bypassRoutes[i % bypassRoutes.length];
    bypassParticles.push(new Particle(route, true));
  }

  const moyamoyaParticles = [];
  for (let i = 0; i < 50; i++) {
    const route = moyamoyaPaths[i % moyamoyaPaths.length];
    moyamoyaParticles.push(new Particle(route, false, true));
  }

  // --- Animation Settings & State Interp ---
  const simulationSettings = {
    globalSpeed: 1.0,
    isStenosisActive: false,
    ischemicSpeedModifier: 1.0,
    moyamoyaOpacity: 0.0,
    bypassOpacity: 0.0,
    strokePulse: 0.0,
    brainTheme: 'healthy'
  };

  let targetStenosisFactor = 0.0;
  let currentStenosisFactor = 0.0;

  let targetMoyamoyaOpacity = 0.0;
  let currentMoyamoyaOpacity = 0.0;

  let targetBypassOpacity = 0.0;
  let currentBypassOpacity = 0.0;

  let targetIschemicFade = 0.0;
  let currentIschemicFade = 0.0;

  let targetStrokeRiskPulse = 0.0;
  let currentStrokeRiskPulse = 0.0;

  function updateSimulationParameters(stage) {
    if (stage === -1) {
      simulationSettings.globalSpeed = 0.8;
      simulationSettings.isStenosisActive = false;
      targetStenosisFactor = 0.0;
      targetMoyamoyaOpacity = 0.0;
      targetBypassOpacity = 0.0;
      targetIschemicFade = 0.0;
      targetStrokeRiskPulse = 0.0;
      simulationSettings.brainTheme = 'healthy';
    } else if (stage === 0) {
      simulationSettings.globalSpeed = 1.2;
      simulationSettings.isStenosisActive = false;
      targetStenosisFactor = 0.0;
      targetMoyamoyaOpacity = 0.0;
      targetBypassOpacity = 0.0;
      targetIschemicFade = 0.0;
      targetStrokeRiskPulse = 0.0;
      simulationSettings.brainTheme = 'healthy';
    } else if (stage === 1) {
      simulationSettings.globalSpeed = 1.0;
      simulationSettings.isStenosisActive = true;
      simulationSettings.ischemicSpeedModifier = 0.4;
      targetStenosisFactor = 1.0;
      targetMoyamoyaOpacity = 0.0;
      targetBypassOpacity = 0.0;
      targetIschemicFade = 0.2;
      targetStrokeRiskPulse = 0.0;
      simulationSettings.brainTheme = 'narrowing';
    } else if (stage === 2) {
      simulationSettings.globalSpeed = 0.8;
      simulationSettings.isStenosisActive = true;
      simulationSettings.ischemicSpeedModifier = 0.15;
      targetStenosisFactor = 1.0;
      targetMoyamoyaOpacity = 0.0;
      targetBypassOpacity = 0.0;
      targetIschemicFade = 0.85;
      targetStrokeRiskPulse = 0.0;
      simulationSettings.brainTheme = 'reduced-flow';
    } else if (stage === 3) {
      simulationSettings.globalSpeed = 0.9;
      simulationSettings.isStenosisActive = true;
      simulationSettings.ischemicSpeedModifier = 0.2;
      targetStenosisFactor = 1.0;
      targetMoyamoyaOpacity = 1.0;
      targetBypassOpacity = 0.0;
      targetIschemicFade = 0.6;
      targetStrokeRiskPulse = 0.0;
      simulationSettings.brainTheme = 'moyamoya';
    } else if (stage === 4) {
      simulationSettings.globalSpeed = 0.6;
      simulationSettings.isStenosisActive = true;
      simulationSettings.ischemicSpeedModifier = 0.1;
      targetStenosisFactor = 1.0;
      targetMoyamoyaOpacity = 1.0;
      targetBypassOpacity = 0.0;
      targetIschemicFade = 0.8;
      targetStrokeRiskPulse = 1.0;
      simulationSettings.brainTheme = 'stroke-risk';
    } else if (stage === 5) {
      simulationSettings.globalSpeed = 1.2;
      simulationSettings.isStenosisActive = true;
      simulationSettings.ischemicSpeedModifier = 1.0;
      targetStenosisFactor = 1.0;
      targetMoyamoyaOpacity = 0.5;
      targetBypassOpacity = 1.0;
      targetIschemicFade = 0.0;
      targetStrokeRiskPulse = 0.0;
      simulationSettings.brainTheme = 'bypass';
    }
  }

  // --- Main Render Loop ---
  function render() {
    ctx.clearRect(0, 0, width, height);

    // Interpolate animation variables
    currentStenosisFactor += (targetStenosisFactor - currentStenosisFactor) * 0.05;
    currentMoyamoyaOpacity += (targetMoyamoyaOpacity - currentMoyamoyaOpacity) * 0.05;
    currentBypassOpacity += (targetBypassOpacity - currentBypassOpacity) * 0.05;
    currentIschemicFade += (targetIschemicFade - currentIschemicFade) * 0.05;
    currentStrokeRiskPulse += (targetStrokeRiskPulse - currentStrokeRiskPulse) * 0.05;

    // Apply auto-rotation + mouse movement
    baseRotationY += 0.003;
    rotationY = baseRotationY + targetRotY;
    rotationX += (targetRotX - rotationX) * 0.05;

    // Setup coordinates: Responsive scaling based on container
    const scale = Math.min(width, height) * (isExperienceActive ? 0.42 : 0.35);
    const dx = width / 2;
    const dy = height / 2;

    // 1. Soft radial background glow to give brain volume
    const brainCenter = project3D(0, 0.1, 0, scale, dx, dy);
    const radialGrad = ctx.createRadialGradient(
      brainCenter.x, brainCenter.y, 10,
      brainCenter.x, brainCenter.y, scale * 0.9
    );
    let glowColor = 'rgba(14, 90, 167, '; // Logo Blue
    if (simulationSettings.brainTheme === 'narrowing') {
      glowColor = 'rgba(84, 163, 229, '; // Light Blue
    } else if (simulationSettings.brainTheme === 'reduced-flow') {
      glowColor = 'rgba(148, 163, 184, ';
    } else if (simulationSettings.brainTheme === 'stroke-risk') {
      glowColor = 'rgba(227, 27, 35, '; // Logo Red
    } else if (simulationSettings.brainTheme === 'bypass') {
      glowColor = 'rgba(14, 90, 167, '; // Logo Blue
    }

    radialGrad.addColorStop(0, glowColor + (0.07 + currentStrokeRiskPulse * 0.05 * (Math.sin(Date.now() / 250) * 0.5 + 0.5)) + ')');
    radialGrad.addColorStop(1, glowColor + '0.0)');
    ctx.fillStyle = radialGrad;
    ctx.beginPath();
    ctx.arc(brainCenter.x, brainCenter.y, scale * 1.0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Stroke Risk Pulse Aura
    if (currentStrokeRiskPulse > 0.01) {
      const pulseCycle = Math.sin(Date.now() / 250) * 0.5 + 0.5;
      ctx.shadowColor = `rgba(227, 27, 35, ${0.4 * currentStrokeRiskPulse * pulseCycle})`; // Logo Red
      ctx.shadowBlur = 40 + pulseCycle * 30;
    }

    // 3. Draw 3D Brain Outline Mesh
    ctx.lineWidth = 1.0;
    brain3DConnections.forEach(([iA, iB]) => {
      const ptA = brain3DNodes[iA];
      const ptB = brain3DNodes[iB];

      const projA = project3D(ptA.x, ptA.y, ptA.z, scale, dx, dy);
      const projB = project3D(ptB.x, ptB.y, ptB.z, scale, dx, dy);

      const avgDepth = (projA.zDepth + projB.zDepth) / 2;
      // Fade distant wires
      const alpha = Math.max(0.04, Math.min(0.6, (1.0 - avgDepth * 0.5) * 0.25));

      ctx.beginPath();
      ctx.moveTo(projA.x, projA.y);
      ctx.lineTo(projB.x, projB.y);

      let wireColor = 'rgba(14, 90, 167, '; // Logo Blue
      if (simulationSettings.brainTheme === 'narrowing') {
        wireColor = 'rgba(84, 163, 229, '; // Light Blue
      } else if (simulationSettings.brainTheme === 'reduced-flow') {
        wireColor = 'rgba(148, 163, 184, ';
      } else if (simulationSettings.brainTheme === 'stroke-risk') {
        const redFactor = Math.sin(Date.now() / 200) * 0.5 + 0.5;
        // Interpolate between grey and Logo Red (227, 27, 35)
        wireColor = `rgba(${148 + (227 - 148) * redFactor}, ${163 + (27 - 163) * redFactor}, ${184 + (35 - 184) * redFactor}, `;
      } else if (simulationSettings.brainTheme === 'bypass') {
        wireColor = 'rgba(14, 90, 167, '; // Logo Blue
      }
      ctx.strokeStyle = wireColor + alpha + ')';
      ctx.stroke();
    });

    ctx.shadowBlur = 0; // Reset shadow

    // 4. Draw Ischemic (Deoxygenated) region shading in 3D
    if (currentIschemicFade > 0.01) {
      // Ischemia affects the middle/front cerebral areas (left side coordinates: x < 0)
      const ischCenter = project3D(-0.4, 0.2, 0.1, scale, dx, dy);
      const grad = ctx.createRadialGradient(
        ischCenter.x, ischCenter.y, 10,
        ischCenter.x, ischCenter.y, scale * 0.6
      );
      grad.addColorStop(0, `rgba(100, 116, 139, ${0.2 * currentIschemicFade})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ischCenter.x, ischCenter.y, scale * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Draw Arteries in 3D
    const icaWidth = 5.0 - currentStenosisFactor * 3.8;
    const mcaAcaBaseWidth = 3.5 - currentStenosisFactor * 2.7;
    const distalWidth = 1.5;

    // Draw main ICA trunk
    ctx.strokeStyle = 'rgba(84, 163, 229, 0.25)'; // Light Blue
    drawSmoothLinePath3D(ctx, ICA, scale, dx, dy, icaWidth);

    // Draw MCA branches
    const mcaColor = `rgba(84, 163, 229, ${0.3 - currentIschemicFade * 0.18})`;
    ctx.strokeStyle = mcaColor;
    drawSmoothLinePath3D(ctx, MCA_main_0, scale, dx, dy, mcaAcaBaseWidth);
    drawSmoothLinePath3D(ctx, MCA_main_1, scale, dx, dy, distalWidth);
    drawSmoothLinePath3D(ctx, MCA_main_2, scale, dx, dy, distalWidth);
    drawSmoothLinePath3D(ctx, MCA_br1, scale, dx, dy, distalWidth);
    drawSmoothLinePath3D(ctx, MCA_br2, scale, dx, dy, distalWidth);

    // Draw ACA branches
    const acaColor = `rgba(84, 163, 229, ${0.3 - currentIschemicFade * 0.18})`;
    ctx.strokeStyle = acaColor;
    drawSmoothLinePath3D(ctx, ACA_main_0, scale, dx, dy, mcaAcaBaseWidth);
    drawSmoothLinePath3D(ctx, ACA_main_1, scale, dx, dy, distalWidth);
    drawSmoothLinePath3D(ctx, ACA_main_2, scale, dx, dy, distalWidth);
    drawSmoothLinePath3D(ctx, ACA_br1, scale, dx, dy, distalWidth);
    drawSmoothLinePath3D(ctx, ACA_br2, scale, dx, dy, distalWidth);

    // Draw PCA branches
    ctx.strokeStyle = 'rgba(84, 163, 229, 0.3)';
    drawSmoothLinePath3D(ctx, PCA_main_0, scale, dx, dy, 3.5);
    drawSmoothLinePath3D(ctx, PCA_main_1, scale, dx, dy, 2.0);
    drawSmoothLinePath3D(ctx, PCA_main_2, scale, dx, dy, 1.5);
    drawSmoothLinePath3D(ctx, PCA_br1, scale, dx, dy, 1.5);
    drawSmoothLinePath3D(ctx, PCA_br2, scale, dx, dy, 1.5);

    // 6. Draw Moyamoya Collaterals (Puff of Smoke Network) in 3D
    if (currentMoyamoyaOpacity > 0.01) {
      ctx.save();
      ctx.shadowColor = 'rgba(84, 163, 229, 0.4)';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = `rgba(84, 163, 229, ${0.25 * currentMoyamoyaOpacity})`;

      moyamoyaPaths.forEach(path => {
        drawSmoothLinePath3D(ctx, path, scale, dx, dy, 1.0);
      });
      ctx.restore();
    }

    // 7. Draw Bypass Surgical pathway (Scalp Graft) in 3D
    if (currentBypassOpacity > 0.01) {
      ctx.save();
      ctx.strokeStyle = `rgba(14, 90, 167, ${0.7 * currentBypassOpacity})`; // Logo Blue
      ctx.shadowColor = 'rgba(14, 90, 167, 0.5)';
      ctx.shadowBlur = 12;
      drawSmoothLinePath3D(ctx, bypassPath, scale, dx, dy, 3.0);

      // Connection anastomosis pulse point
      const connProj = project3D(bypassPath[bypassPath.length - 1].x, bypassPath[bypassPath.length - 1].y, bypassPath[bypassPath.length - 1].z, scale, dx, dy);
      ctx.beginPath();
      ctx.arc(connProj.x, connProj.y, 5 * connProj.scaleProj, 0, Math.PI * 2);
      ctx.fillStyle = '#54a3e5';
      ctx.fill();
      ctx.restore();
    }

    // 8. Update & Draw Blood Particles
    let activeParticlesCount = MAX_PARTICLES;
    if (currentStage === 2) activeParticlesCount = 50;
    else if (currentStage === 4) activeParticlesCount = 35;

    let mainFlowColor = 'rgba(84, 163, 229, 1.0)'; // Light Blue
    if (currentStage === 2) {
      mainFlowColor = 'rgba(100, 116, 139, 0.7)';
    } else if (currentStage === 4) {
      mainFlowColor = 'rgba(227, 27, 35, 0.8)'; // Logo Red
    }

    for (let i = 0; i < activeParticlesCount; i++) {
      const p = particles[i];
      p.update(simulationSettings);

      let pColor = mainFlowColor;
      // PCA stays healthy and bright
      const isPCA = p.route[p.route.length - 1].x > 0.1 && p.route[p.route.length - 1].y > 0.15;
      if (isPCA && currentStage !== -1 && currentStage !== 0 && currentStage !== 5) {
        pColor = 'rgba(84, 163, 229, 0.8)';
      }
      p.draw(ctx, scale, dx, dy, pColor);
    }

    if (currentMoyamoyaOpacity > 0.05) {
      moyamoyaParticles.forEach(p => {
        p.update(simulationSettings);
        p.draw(ctx, scale, dx, dy, `rgba(84, 163, 229, ${0.8 * currentMoyamoyaOpacity})`);
      });
    }

    if (currentBypassOpacity > 0.05) {
      bypassParticles.forEach(p => {
        p.update(simulationSettings);
        p.draw(ctx, scale, dx, dy, `rgba(84, 163, 229, ${1.0 * currentBypassOpacity})`);
      });
    }

    requestAnimationFrame(render);
  }

  // --- Step-by-Step Experience Panel Updates ---
  function updatePanelText() {
    const stage = stagesData[currentStage];

    panelStepIndicator.textContent = stage.step;

    stageTitleAr.textContent = stage.titleAr;
    stageTitleEn.textContent = stage.titleEn;

    stageDescAr.textContent = stage.descAr;
    stageDescEn.textContent = stage.descEn;

    // Manage button states
    prevBtn.disabled = currentStage === 0;

    if (currentStage === stagesData.length - 1) {
      nextBtn.innerHTML = currentLanguage === 'ar' ? 'إنهاء' : 'Finish';
    } else {
      nextBtn.innerHTML = (currentLanguage === 'ar' ? 'التالي' : 'Next') + ` <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="margin-left: 4px; vertical-align: middle; transform: ${currentLanguage === 'ar' ? 'scaleX(-1)' : 'none'}"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
    }

    // Update dots indicator
    const dots = dotsContainer.querySelectorAll('.dot');
    dots.forEach((dot, idx) => {
      if (idx === currentStage) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    updateSimulationParameters(currentStage);
  }

  // --- Navigation Controls ---
  function setStage(stageIndex) {
    if (stageIndex >= 0 && stageIndex < stagesData.length) {
      currentStage = stageIndex;
      updatePanelText();
    } else if (stageIndex >= stagesData.length) {
      closeExperience();
    }
  }

  function startExperience() {
    isExperienceActive = true;
    experienceSection.classList.add('experience-active');
    heroContent.classList.add('fade-out');
    scrollIndicator.classList.add('fade-out');
    experiencePanel.classList.add('active');

    // Start at Stage 1
    setStage(0);

    // Trigger canvas resizing
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 50);
  }

  function closeExperience() {
    isExperienceActive = false;
    currentStage = -1;
    experienceSection.classList.remove('experience-active');
    experiencePanel.classList.remove('active');
    heroContent.classList.remove('fade-out');
    scrollIndicator.classList.remove('fade-out');

    updateSimulationParameters(-1);

    // Trigger canvas resizing
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 50);
  }

  // Connect Buttons
  startExperienceBtn.addEventListener('click', startExperience);
  closeExperienceBtn.addEventListener('click', closeExperience);

  prevBtn.addEventListener('click', () => {
    setStage(currentStage - 1);
  });

  nextBtn.addEventListener('click', () => {
    setStage(currentStage + 1);
  });

  // Dots click behavior
  const dots = dotsContainer.querySelectorAll('.dot');
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const stepIdx = parseInt(dot.getAttribute('data-step'));
      setStage(stepIdx);
    });
  });

  // Keyboard navigation for steps
  window.addEventListener('keydown', (e) => {
    if (!isExperienceActive) return;
    if (e.key === 'ArrowRight') {
      if (currentLanguage === 'ar') {
        if (currentStage > 0) setStage(currentStage - 1);
      } else {
        if (currentStage < stagesData.length - 1) setStage(currentStage + 1);
      }
    } else if (e.key === 'ArrowLeft') {
      if (currentLanguage === 'ar') {
        if (currentStage < stagesData.length - 1) setStage(currentStage + 1);
      } else {
        if (currentStage > 0) setStage(currentStage - 1);
      }
    } else if (e.key === 'Escape') {
      closeExperience();
    }
  });

  // --- Scroll-Triggered Reveal Animations ---
  const infoSections = document.querySelectorAll('section.info-section');
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  infoSections.forEach(section => {
    observer.observe(section);
  });

  // Initialize Canvas idle render
  updateSimulationParameters(-1);
  render();
});
