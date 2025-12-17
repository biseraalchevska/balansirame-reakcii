const reactions = [
    {
      id: "water",
      label: "Водород + Кислород → Вода",
      reactants: [
        { key: "h2", formula: "H₂", atoms: { H: 2 } },
        { key: "o2", formula: "O₂", atoms: { O: 2 } }
      ],
      products: [
        { key: "h2o", formula: "H₂O", atoms: { H: 2, O: 1 } }
      ]
    },
    {
      id: "co2",
      label: "Јаглерод + Кислород → Јаглерод Диоксид",
      reactants: [
        { key: "c", formula: "C", atoms: { C: 1 } },
        { key: "o2", formula: "O₂", atoms: { O: 2 } }
      ],
      products: [
        { key: "co2", formula: "CO₂", atoms: { C: 1, O: 2 } }
      ]
    },
    {
        id: "photosynthesis",
        label: "Јаглерод Диоксид + Вода → Глукоза + Кислород",
        reactants: [
          { key: "co2", formula: "CO₂", atoms: { C: 1, O: 2 } },
          { key: "o2_r", formula: "H₂O", atoms: { H: 2, O:1 } }
        ],
        products: [
          { key: "glucose", formula: "C₆H₁₂O₆", atoms: { C: 6, H: 12, O:6 } },
          { key: "o2_p", formula: "O₂", atoms: { O: 2 } }
        ]
      }
  ];
  
  let currentReactionIndex = 0;
  let currentReaction;
  let coefficients = {};
  
  function initCoefficients(reaction) {
    coefficients = {};
    [...reaction.reactants, ...reaction.products].forEach(mol => {
      coefficients[mol.key] = 1;
    });
  }
  
  function renderEquationBar(reaction) {
    const bar = document.getElementById("equation-bar");
    bar.innerHTML = "";
  
    const renderMol = mol => {
      const coef = coefficients[mol.key];
  
      bar.innerHTML += `
        <div class="molecule-control">
          <div class="coefficient">
            ${coef === 1 ? "" : coef}${mol.formula}
          </div>
          <div class="control-buttons">
            <button class="coef-btn" data-target="${mol.key}" data-dir="-">−</button>
            <button class="coef-btn" data-target="${mol.key}" data-dir="+">+</button>
          </div>
        </div>
      `;
    };
  
    reaction.reactants.forEach((mol, i) => {
      renderMol(mol);
      if (i < reaction.reactants.length - 1) {
        bar.innerHTML += `<span class="operator">+</span>`;
      }
    });
  
    bar.innerHTML += `<span class="operator">→</span>`;
  
    reaction.products.forEach((mol, i) => {
      renderMol(mol);
      if (i < reaction.products.length - 1) {
        bar.innerHTML += `<span class="operator">+</span>`;
      }
    });
  
    attachCoefficientHandlers();
  }
  
  function renderSide(containerId, side) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";
  
    side.forEach(mol => {
      for (let i = 0; i < coefficients[mol.key]; i++) {
        const molDiv = document.createElement("div");
        molDiv.className = "molecule";
  
        Object.entries(mol.atoms).forEach(([el, count]) => {
          for (let j = 0; j < count; j++) {
            const atom = document.createElement("div");
            atom.className = `atom ${el}`;
            atom.textContent = el;
            molDiv.appendChild(atom);
          }
        });
  
        container.appendChild(molDiv);
      }
    });
  }
  
  function renderScales(reaction) {
    const scaleBox = document.getElementById("scales");
    scaleBox.innerHTML = "";
  
    const elements = new Set();
    [...reaction.reactants, ...reaction.products].forEach(m =>
      Object.keys(m.atoms).forEach(el => elements.add(el))
    );
  
    elements.forEach(el => {
      scaleBox.innerHTML += `
        <div class="scale" id="scale-${el}">
          <strong>${el}</strong>
          <div>
            <span id="${el}-left">0</span> | <span id="${el}-right">0</span>
          </div>
        </div>
      `;
    });
  }
  
  function countAtoms(side) {
    const totals = {};
    side.forEach(mol => {
      Object.entries(mol.atoms).forEach(([el, count]) => {
        totals[el] = (totals[el] || 0) + count * coefficients[mol.key];
      });
    });
    return totals;
  }
  
  function updateScales() {
    const left = countAtoms(currentReaction.reactants);
    const right = countAtoms(currentReaction.products);
  
    let balanced = true;
  
    Object.keys({ ...left, ...right }).forEach(el => {
      document.getElementById(`${el}-left`).textContent = left[el] || 0;
      document.getElementById(`${el}-right`).textContent = right[el] || 0;
  
      const isBalanced = (left[el] || 0) === (right[el] || 0);
      document.getElementById(`scale-${el}`)
        .classList.toggle("balanced", isBalanced);
  
      if (!isBalanced) balanced = false;
    });
  
    const feedback = document.getElementById("feedback");
    feedback.textContent = balanced
      ? "Равенката е израмнета!"
      : "Равенката не е точно израмнета.";
    feedback.style.color = balanced ? "green" : "red";
  }
  
  function render() {
    renderSide("reactants", currentReaction.reactants);
    renderSide("products", currentReaction.products);
    updateScales();
  }
  
  function attachCoefficientHandlers() {
    document.querySelectorAll(".coef-btn").forEach(btn => {
      btn.onclick = () => {
        const key = btn.dataset.target;
        const dir = btn.dataset.dir;
  
        if (dir === "+" ) coefficients[key]++;
        if (dir === "-" && coefficients[key] > 1) coefficients[key]--;
  
        renderEquationBar(currentReaction);
        render();
      };
    });
  }
  
  function loadReaction(index) {
    currentReactionIndex = index;
    currentReaction = reactions[index];
  
    initCoefficients(currentReaction);
    renderEquationBar(currentReaction);
    renderScales(currentReaction);
    render();
  
    document.getElementById("reaction-label").textContent =
      currentReaction.label;
  
    document.getElementById("prevReaction").disabled =
      index === 0;
    document.getElementById("nextReaction").disabled =
      index === reactions.length - 1;
  }
  
  document.getElementById("prevReaction").onclick = () => {
    if (currentReactionIndex > 0) {
      loadReaction(currentReactionIndex - 1);
    }
  };
  
  document.getElementById("nextReaction").onclick = () => {
    if (currentReactionIndex < reactions.length - 1) {
      loadReaction(currentReactionIndex + 1);
    }
  };
  
  loadReaction(0);
  