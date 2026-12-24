// Hand-worked answers shown on the problem page. tests/problems.test.js recomputes each one
// independently from the models. tolerance is relative.
const ProblemAnswers = {
  p1: { value: 84, tolerance: 0 },
  p2: { value: 0.159, tolerance: 0.01 },
  p3: { value: 0.884, tolerance: 0.01 },
  p4: { value: 12.1, tolerance: 0.01 },
  p5: { value: 164.1, tolerance: 0.003 },
  p6: { value: 3, tolerance: 0 },
  p7: { value: 11.53, tolerance: 0.01 },
  p8: { value: 1.0043, tolerance: 0.0002 },
  p9: { value: 0.949, tolerance: 0.01 },
  p10: { value: 16, tolerance: 0.01 },
  p11: { value: 0.204, tolerance: 0.02 },
  p12: { value: 1.35e5, tolerance: 0.02 },
  p13: { value: 165, tolerance: 0.01 },
  p14: { value: 304, tolerance: 0.01 },
  p15: { value: 1.05e-12, tolerance: 0.02 },
  p16: { value: 2.16, tolerance: 0.01 },
};

if (typeof module !== 'undefined' && module.exports) module.exports = ProblemAnswers;
