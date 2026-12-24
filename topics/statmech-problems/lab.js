(() => {
  const { byId, setText, reveal } = LabKit;
  const total = Object.keys(ProblemAnswers).length;
  const solved = new Set();

  // Accepts 1.05e-12, 1.05×10^-12, 1.05*10^-12 and full-width or Unicode minus signs.
  function parse(text) {
    const plain = text.trim().replace(/[−－–]/g, '-').replace(/，|,/g, '').replace(/\s+/g, '')
      .replace(/[×x*]10\^?\(?(-?\d+)\)?$/i, 'e$1');
    return plain === '' ? NaN : Number(plain);
  }

  for (const form of document.querySelectorAll('form[data-problem]')) {
    const { value, tolerance } = ProblemAnswers[form.dataset.problem];
    const feedback = form.querySelector('output');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const answer = parse(form.elements.answer.value);
      const error = Math.abs(answer / value - 1);
      let message;
      if (Number.isNaN(answer)) message = '请输入一个数，例如 0.159 或 1.05e-12。';
      else if (error <= tolerance + 1e-12) {
        solved.add(form.dataset.problem);
        message = '✓ 正确。';
      } else if (Math.abs(answer) > 0 && Math.abs(Math.log10(Math.abs(answer / value))) > 1.5) message = '✗ 差了不止一个数量级，先查单位。';
      else if (error < 0.05) message = '✗ 很接近，检查有效数字或中间舍入。';
      else message = '✗ 还不对。展开解答前再看一眼提示。';
      setText(feedback, message);
      feedback.dataset.state = message.startsWith('✓') ? 'right' : 'wrong';
      setText('score', `已答对 ${solved.size} / ${total}`);
    });
  }
  setText('score', `已答对 0 / ${total}`);
  byId('score').hidden = false;
  reveal();
})();
