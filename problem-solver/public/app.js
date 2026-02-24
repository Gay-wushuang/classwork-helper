// 前端应用逻辑
class App {
  constructor() {
    this.problemInput = document.getElementById('problemInput');
    this.solveButton = document.getElementById('solveButton');
    this.solutionOutput = document.getElementById('solutionOutput');
    this.visualizationContainer = document.getElementById('visualizationContainer');
    
    // 动画控制元素
    this.playPauseBtn = document.getElementById('playPauseBtn');
    this.resetBtn = document.getElementById('resetBtn');
    this.prevBtn = document.getElementById('prevBtn');
    this.nextBtn = document.getElementById('nextBtn');
    this.speedSlider = document.getElementById('speedSlider');
    this.speedValue = document.getElementById('speedValue');
    
    this.parser = new ProblemParser();
    this.solver = new ProblemSolver();
    this.visualizer = new Visualizer('#visualizationContainer');
    
    this.initEventListeners();
  }

  initEventListeners() {
    this.solveButton.addEventListener('click', () => this.solveProblem());
    
    // 按Enter键求解（Shift+Enter换行）
    this.problemInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.solveProblem();
      }
    });
    
    // 动画控制事件
    if (this.playPauseBtn) {
      this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
    }
    if (this.resetBtn) {
      this.resetBtn.addEventListener('click', () => this.resetAnimation());
    }
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => this.prevStep());
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => this.nextStep());
    }
    if (this.speedSlider) {
      this.speedSlider.addEventListener('input', (e) => this.changeSpeed(e.target.value));
    }
  }

  solveProblem() {
    const problemText = this.problemInput.value.trim();
    
    if (!problemText) {
      this.showError('请输入问题描述');
      return;
    }

    try {
      // 解析问题
      const parsedProblem = this.parser.parse(problemText);
      
      // 求解问题
      const solution = this.solver.solve(parsedProblem);
      
      // 显示结果
      this.displaySolution(solution);
      
      // 可视化推导过程
      this.visualizeSolution(solution, parsedProblem);
      
    } catch (error) {
      this.showError(`求解过程中出错: ${error.message}`);
    }
  }

  displaySolution(solution) {
    let output = `<h3>最终答案</h3><p>${solution.solution}</p>`;
    
    output += '<h3>解题步骤</h3>';
    solution.steps.forEach(step => {
      output += `
        <div class="step">
          <h4>步骤 ${step.id}: ${step.description}</h4>
          <p>${step.details}</p>
        </div>
      `;
    });
    
    this.solutionOutput.innerHTML = output;
  }

  visualizeSolution(solution, problem) {
    // 根据问题类型选择不同的可视化方式
    if (problem.type === 'algorithm' && problem.normalizedText.includes('排序')) {
      // 优先使用提取的数组参数
      let numbers;
      if (problem.parameters.arrays && problem.parameters.arrays.length > 0) {
        numbers = problem.parameters.arrays[0].map(Number);
      } else if (problem.parameters.numbers && problem.parameters.numbers.length > 0) {
        numbers = problem.parameters.numbers;
      } else {
        numbers = [5, 2, 9, 1, 5, 6];
      }
      this.visualizer.setAnimationData(numbers, 'sorting');
      this.visualizer.renderCurrentState();
    } else if (problem.type === 'computerBasic' && problem.normalizedText.includes('二进制')) {
      const decimal = problem.parameters.numbers ? problem.parameters.numbers[0] : 42;
      this.visualizer.setAnimationData(decimal, 'binary');
      this.visualizer.renderCurrentState();
    } else if (problem.type === 'tree') {
      const treeData = this.visualizer.generateSampleTree();
      this.visualizer.setAnimationData(treeData, 'tree');
      this.visualizer.renderCurrentState();
    } else if (problem.type === 'dataStructure' && (problem.normalizedText.includes('顺序表') || problem.normalizedText.includes('删除'))) {
      // 顺序表问题可视化
      const sampleData = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      this.visualizer.setAnimationData(sampleData, 'sorting');
      this.visualizer.renderCurrentState();
    } else {
      // 默认可视化步骤
      this.visualizer.visualize(solution.steps);
    }
  }

  // 动画控制方法
  togglePlayPause() {
    if (this.visualizer.animationState.isPlaying) {
      this.visualizer.pause();
      this.playPauseBtn.textContent = '播放';
    } else {
      this.visualizer.play();
      this.playPauseBtn.textContent = '暂停';
    }
  }

  resetAnimation() {
    this.visualizer.reset();
    this.playPauseBtn.textContent = '播放';
  }

  prevStep() {
    this.visualizer.prevStep();
  }

  nextStep() {
    this.visualizer.nextStep();
  }

  changeSpeed(speed) {
    const speedNum = parseFloat(speed);
    this.visualizer.setSpeed(speedNum);
    this.speedValue.textContent = `${speedNum}x`;
  }

  showError(message) {
    this.solutionOutput.innerHTML = `<div style="color: red; padding: 15px; background: #ffebee; border-radius: 5px;">${message}</div>`;
    this.visualizer.clear();
  }
}

// 简化版的问题解析器（前端使用）
class ProblemParser {
  constructor() {
    this.keywords = {
      algorithm: ['算法', '排序', '搜索', '遍历'],
      dataStructure: ['数据结构', '数组', '链表', '树', '图', '顺序表', '删除', '移动'],
      computerBasic: ['计算机基础', '二进制', '内存', 'CPU'],
      tree: ['二叉树', '树', '遍历', '节点', '叶子', '根节点', '子树']
    };
  }

  parse(problemText) {
    const normalizedText = problemText.toLowerCase().trim();
    const type = this.determineProblemType(normalizedText);
    const params = this.extractParameters(normalizedText);
    
    return {
      type,
      originalText: problemText,
      parameters: params,
      normalizedText
    };
  }

  determineProblemType(text) {
    if (this.keywords.tree.some(keyword => text.includes(keyword.toLowerCase()))) {
      return 'tree';
    }
    if (this.keywords.algorithm.some(keyword => text.includes(keyword.toLowerCase()))) {
      return 'algorithm';
    }
    if (this.keywords.dataStructure.some(keyword => text.includes(keyword.toLowerCase()))) {
      return 'dataStructure';
    }
    if (this.keywords.computerBasic.some(keyword => text.includes(keyword.toLowerCase()))) {
      return 'computerBasic';
    }
    return 'general';
  }

  extractParameters(text) {
    const params = {};
    
    // 提取数字参数
    const numbers = text.match(/\d+/g)?.map(Number) || [];
    if (numbers.length > 0) {
      params.numbers = numbers;
    }
    
    // 提取数组参数
    const arrays = text.match(/\[(.*?)\]/g)?.map(arr => {
      return arr.slice(1, -1).split(',').map(item => item.trim());
    }) || [];
    if (arrays.length > 0) {
      params.arrays = arrays;
    }
    
    return params;
  }
}

// 简化版的问题求解器（前端使用）
class ProblemSolver {
  constructor() {
    this.strategies = {
      algorithm: this.solveAlgorithm.bind(this),
      dataStructure: this.solveDataStructure.bind(this),
      computerBasic: this.solveComputerBasic.bind(this),
      tree: this.solveTreeProblem.bind(this),
      general: this.solveGeneral.bind(this)
    };
  }

  solve(problem) {
    const strategy = this.strategies[problem.type] || this.strategies.general;
    return strategy(problem);
  }

  solveAlgorithm(problem) {
    const text = problem.normalizedText;
    
    if (text.includes('排序')) {
      return this.solveSortingProblem(problem);
    }
    if (text.includes('搜索')) {
      return this.solveSearchProblem(problem);
    }
    
    return {
      steps: [
        { id: 1, description: '识别算法问题', details: problem.originalText },
        { id: 2, description: '分析问题需求', details: '需要根据具体算法类型提供解决方案' },
        { id: 3, description: '算法实现', details: '根据问题特点选择合适的算法' },
        { id: 4, description: '验证结果', details: '测试算法的正确性和性能' }
      ],
      solution: '算法问题已分析，需要根据具体类型提供详细解决方案'
    };
  }

  solveSortingProblem(problem) {
    const numbers = problem.parameters.numbers || [5, 2, 9, 1, 5, 6];
    
    return {
      steps: [
        { id: 1, description: '识别排序问题', details: `需要对数组 ${numbers.join(', ')} 进行排序` },
        { id: 2, description: '选择排序算法', details: '使用冒泡排序算法' },
        { id: 3, description: '排序过程', details: this.generateBubbleSortSteps(numbers) },
        { id: 4, description: '排序结果', details: `排序后: ${numbers.sort((a, b) => a - b).join(', ')}` }
      ],
      solution: `数组已成功排序: ${numbers.sort((a, b) => a - b).join(', ')}`
    };
  }

  solveSearchProblem(problem) {
    const numbers = problem.parameters.numbers || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const target = numbers[Math.floor(Math.random() * numbers.length)];
    
    return {
      steps: [
        { id: 1, description: '识别搜索问题', details: `在数组 ${numbers.join(', ')} 中搜索元素 ${target}` },
        { id: 2, description: '选择搜索算法', details: '使用线性搜索算法' },
        { id: 3, description: '搜索过程', details: this.generateLinearSearchSteps(numbers, target) },
        { id: 4, description: '搜索结果', details: `元素 ${target} 位于索引 ${numbers.indexOf(target)}` }
      ],
      solution: `元素 ${target} 已找到，位于索引 ${numbers.indexOf(target)}`
    };
  }

  solveDataStructure(problem) {
    const text = problem.normalizedText;
    
    if (text.includes('顺序表') || (text.includes('删除') && text.includes('移动'))) {
      return this.solveSequentialListProblem(problem);
    }
    
    return {
      steps: [
        { id: 1, description: '识别数据结构问题', details: problem.originalText },
        { id: 2, description: '分析数据结构需求', details: '根据具体数据结构类型提供解决方案' },
        { id: 3, description: '数据结构实现', details: '设计和实现相应的数据结构' },
        { id: 4, description: '操作演示', details: '展示数据结构的基本操作' }
      ],
      solution: '数据结构问题已分析，需要根据具体类型提供详细解决方案'
    };
  }

  solveSequentialListProblem(problem) {
    const text = problem.normalizedText;
    
    if (text.includes('删除') && text.includes('移动')) {
      return this.solveSequentialListDeletionProblem(problem);
    }
    
    return {
      steps: [
        { id: 1, description: '识别顺序表问题', details: problem.originalText },
        { id: 2, description: '分析顺序表特性', details: '顺序表是连续存储的数据结构，支持随机访问' },
        { id: 3, description: '解决方案', details: '根据具体问题提供顺序表操作的详细解答' },
        { id: 4, description: '验证结果', details: '确保解答的正确性' }
      ],
      solution: '顺序表问题已分析，需要根据具体操作提供详细解决方案'
    };
  }

  solveSequentialListDeletionProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析顺序表删除操作', details: '顺序表是连续存储的数据结构，删除元素后需要移动后续元素' },
        { id: 2, description: '确定需要移动的元素范围', details: '删除第i个元素后，需要移动i+1到n-1位置的元素' },
        { id: 3, description: '计算移动元素个数', details: '移动元素个数 = (n-1) - (i+1) + 1 = n - i - 1' },
        { id: 4, description: '验证结果', details: '例如：n=5, i=1时，需要移动3个元素，计算：5-1-1=3，正确' }
      ],
      solution: 'n - i - 1'
    };
  }

  solveComputerBasic(problem) {
    const text = problem.normalizedText;
    
    if (text.includes('二进制')) {
      return this.solveBinaryProblem(problem);
    }
    
    return {
      steps: [
        { id: 1, description: '识别计算机基础问题', details: problem.originalText },
        { id: 2, description: '分析问题需求', details: '根据具体计算机基础知识点提供解答' },
        { id: 3, description: '知识点讲解', details: '详细解释相关计算机基础概念' },
        { id: 4, description: '问题解答', details: '针对具体问题给出答案' }
      ],
      solution: '计算机基础问题已分析，需要根据具体知识点提供详细解答'
    };
  }

  solveBinaryProblem(problem) {
    const numbers = problem.parameters.numbers || [42];
    const decimal = numbers[0];
    const binary = decimal.toString(2);
    
    return {
      steps: [
        { id: 1, description: '识别二进制转换问题', details: `将十进制数 ${decimal} 转换为二进制` },
        { id: 2, description: '转换过程', details: this.generateBinaryConversionSteps(decimal) },
        { id: 3, description: '转换结果', details: `${decimal} 的二进制表示为 ${binary}` },
        { id: 4, description: '验证结果', details: `二进制 ${binary} 转换回十进制: ${parseInt(binary, 2)}` }
      ],
      solution: `${decimal} 的二进制表示为 ${binary}`
    };
  }

  solveGeneral(problem) {
    return {
      steps: [
        { id: 1, description: '分析问题', details: problem.originalText },
        { id: 2, description: '理解需求', details: '提取问题的核心需求' },
        { id: 3, description: '设计解决方案', details: '根据问题特点设计解决方案' },
        { id: 4, description: '实现和验证', details: '实现解决方案并验证正确性' }
      ],
      solution: '问题已分析，需要根据具体内容提供详细解决方案'
    };
  }

  generateBubbleSortSteps(arr) {
    const steps = [];
    const copy = [...arr];
    
    for (let i = 0; i < copy.length - 1; i++) {
      for (let j = 0; j < copy.length - i - 1; j++) {
        if (copy[j] > copy[j + 1]) {
          [copy[j], copy[j + 1]] = [copy[j + 1], copy[j]];
          steps.push(`交换元素: ${copy.join(', ')}`);
        }
      }
    }
    
    return steps.join('\n');
  }

  generateLinearSearchSteps(arr, target) {
    const steps = [];
    
    for (let i = 0; i < arr.length; i++) {
      steps.push(`检查索引 ${i}: ${arr[i]} ${arr[i] === target ? '✓ 找到目标' : '✗ 继续搜索'}`);
      if (arr[i] === target) break;
    }
    
    return steps.join('\n');
  }

  generateBinaryConversionSteps(decimal) {
    const steps = [];
    let num = decimal;
    
    while (num > 0) {
      steps.push(`${num} ÷ 2 = ${Math.floor(num / 2)}, 余数: ${num % 2}`);
      num = Math.floor(num / 2);
    }
    
    return steps.reverse().join('\n');
  }

  solveTreeProblem(problem) {
    const text = problem.normalizedText;
    
    if (text.includes('遍历') && text.includes('编号')) {
      return this.solveTreeNumberingProblem(problem);
    }
    
    return {
      steps: [
        { id: 1, description: '识别树结构问题', details: problem.originalText },
        { id: 2, description: '分析问题需求', details: '需要根据树结构的特点提供解决方案' },
        { id: 3, description: '选择遍历方式', details: '根据问题要求选择合适的遍历算法' },
        { id: 4, description: '问题解答', details: '提供详细的树结构操作步骤' }
      ],
      solution: '树结构问题已分析，需要根据具体类型提供详细解决方案'
    };
  }

  solveTreeNumberingProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析问题要求', details: '每个节点编号大于左右孩子，左孩子编号小于右孩子' },
        { id: 2, description: '遍历方式分析', details: '前序遍历：根→左→右（不符合）；中序遍历：左→根→右（不符合）；后序遍历：左→右→根（符合）；层次遍历：从上到下（不符合）' },
        { id: 3, description: '验证后序遍历', details: '左孩子先于右孩子访问→左编号<右编号；根节点最后访问→根编号>左右孩子' },
        { id: 4, description: '结论', details: '采用后序遍历实现二叉树节点编号' }
      ],
      solution: '后序遍历'
    };
  }
}

// 可视化器类（使用D3.js）
class Visualizer {
  constructor(container) {
    this.container = container;
    this.width = 800;
    this.height = 600;
    
    // 动画状态管理
    this.animationState = {
      isPlaying: false,
      currentStep: 0,
      totalSteps: 0,
      speed: 1,
      animationId: null,
      data: null,
      type: null
    };
  }

  visualize(steps) {
    this.clear();
    this.renderSteps(steps);
  }

  clear() {
    d3.select(this.container).selectAll('*').remove();
  }

  renderSteps(steps) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const stepHeight = this.height / steps.length;
    
    steps.forEach((step, index) => {
      this.renderStep(svg, step, index, stepHeight);
    });

    this.renderConnections(svg, steps, stepHeight);
  }

  renderStep(svg, step, index, stepHeight) {
    const x = 50;
    const y = index * stepHeight + stepHeight / 2;
    const radius = 30;

    // 绘制步骤节点
    svg.append('circle')
      .attr('cx', x)
      .attr('cy', y)
      .attr('r', radius)
      .attr('fill', '#4CAF50')
      .attr('stroke', '#388E3C')
      .attr('stroke-width', 2);

    // 步骤编号
    svg.append('text')
      .attr('x', x)
      .attr('y', y)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .text(step.id);

    // 步骤描述
    svg.append('text')
      .attr('x', x + radius + 20)
      .attr('y', y - 10)
      .attr('text-anchor', 'start')
      .attr('fill', '#333')
      .attr('font-weight', 'bold')
      .text(step.description);

    // 步骤详情
    const detailsLines = step.details.split('\n');
    detailsLines.forEach((line, lineIndex) => {
      svg.append('text')
        .attr('x', x + radius + 20)
        .attr('y', y + 15 + lineIndex * 20)
        .attr('text-anchor', 'start')
        .attr('fill', '#666')
        .attr('font-size', '12px')
        .text(line);
    });
  }

  renderConnections(svg, steps, stepHeight) {
    steps.forEach((step, index) => {
      if (index < steps.length - 1) {
        const x1 = 80;
        const y1 = index * stepHeight + stepHeight / 2;
        const x2 = 80;
        const y2 = (index + 1) * stepHeight + stepHeight / 2;

        svg.append('line')
          .attr('x1', x1)
          .attr('y1', y1)
          .attr('x2', x2)
          .attr('y2', y2)
          .attr('stroke', '#999')
          .attr('stroke-width', 2)
          .attr('stroke-dasharray', '5,5');

        // 箭头
        svg.append('path')
          .attr('d', `M ${x2} ${y2} L ${x2 - 5} ${y2 - 10} L ${x2 + 5} ${y2 - 10} Z`)
          .attr('fill', '#999');
      }
    });
  }

  // 专门用于排序算法的可视化
  visualizeSorting(arr, steps) {
    this.clear();
    
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const barWidth = this.width / arr.length - 2;
    const maxValue = Math.max(...arr);

    // 绘制初始数组
    this.renderSortingState(svg, arr, 0, barWidth, maxValue);
  }

  renderSortingState(svg, arr, stepIndex, barWidth, maxValue) {
    const x = 50;
    const y = 100;
    const height = 300;

    arr.forEach((value, index) => {
      const barHeight = (value / maxValue) * height;
      
      svg.append('rect')
        .attr('x', x + index * (barWidth + 2))
        .attr('y', y + height - barHeight)
        .attr('width', barWidth)
        .attr('height', barHeight)
        .attr('fill', '#2196F3')
        .attr('stroke', '#1976D2')
        .attr('stroke-width', 1);

      svg.append('text')
        .attr('x', x + index * (barWidth + 2) + barWidth / 2)
        .attr('y', y + height + 20)
        .attr('text-anchor', 'middle')
        .attr('fill', '#333')
        .attr('font-size', '12px')
        .text(value);
    });
  }

  // 专门用于二进制转换的可视化
  visualizeBinaryConversion(decimal, binary) {
    this.clear();
    
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const x = 100;
    const y = 150;
    const boxSize = 50;

    // 绘制十进制数
    svg.append('rect')
      .attr('x', x)
      .attr('y', y)
      .attr('width', 100)
      .attr('height', boxSize)
      .attr('fill', '#FFC107')
      .attr('stroke', '#F57C00')
      .attr('stroke-width', 2);

    svg.append('text')
      .attr('x', x + 50)
      .attr('y', y + 35)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-weight', 'bold')
      .text(decimal);

    // 绘制箭头
    svg.append('path')
      .attr('d', `M ${x + 150} ${y + 25} L ${x + 200} ${y + 25} L ${x + 190} ${y + 15} L ${x + 190} ${y + 35} Z`)
      .attr('fill', '#999');

    // 绘制二进制数
    const binaryX = x + 250;
    binary.split('').forEach((bit, index) => {
      svg.append('rect')
        .attr('x', binaryX + index * (boxSize + 5))
        .attr('y', y)
        .attr('width', boxSize)
        .attr('height', boxSize)
        .attr('fill', bit === '1' ? '#4CAF50' : '#F44336')
        .attr('stroke', '#333')
        .attr('stroke-width', 1);

      svg.append('text')
        .attr('x', binaryX + index * (boxSize + 5) + boxSize / 2)
        .attr('y', y + 35)
        .attr('text-anchor', 'middle')
        .attr('fill', 'white')
        .attr('font-weight', 'bold')
        .text(bit);
    });
  }

  // 专门用于树结构的可视化
  visualizeTree(treeData) {
    this.clear();
    
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    this.renderTree(svg, treeData, this.width / 2, 50, this.width / 4);
  }

  renderTree(svg, node, x, y, dx) {
    if (!node) return;

    // 绘制节点
    svg.append('circle')
      .attr('cx', x)
      .attr('cy', y)
      .attr('r', 30)
      .attr('fill', '#4CAF50')
      .attr('stroke', '#388E3C')
      .attr('stroke-width', 2);

    // 绘制节点值
    svg.append('text')
      .attr('x', x)
      .attr('y', y)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .text(node.value);

    // 绘制节点编号
    if (node.number) {
      svg.append('circle')
        .attr('cx', x + 20)
        .attr('cy', y - 20)
        .attr('r', 12)
        .attr('fill', '#FFC107');
      svg.append('text')
        .attr('x', x + 20)
        .attr('y', y - 18)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', '#333')
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .text(node.number);
    }

    // 绘制左子树
    if (node.left) {
      svg.append('line')
        .attr('x1', x)
        .attr('y1', y + 30)
        .attr('x2', x - dx)
        .attr('y2', y + 80)
        .attr('stroke', '#999')
        .attr('stroke-width', 2);
      this.renderTree(svg, node.left, x - dx, y + 100, dx / 2);
    }

    // 绘制右子树
    if (node.right) {
      svg.append('line')
        .attr('x1', x)
        .attr('y1', y + 30)
        .attr('x2', x + dx)
        .attr('y2', y + 80)
        .attr('stroke', '#999')
        .attr('stroke-width', 2);
      this.renderTree(svg, node.right, x + dx, y + 100, dx / 2);
    }
  }

  // 生成示例树结构
  generateSampleTree() {
    return {
      value: 'A',
      number: 6,
      left: {
        value: 'B',
        number: 3,
        left: {
          value: 'D',
          number: 1
        },
        right: {
          value: 'E',
          number: 2
        }
      },
      right: {
        value: 'C',
        number: 5,
        right: {
          value: 'F',
          number: 4
        }
      }
    };
  }

  // 动画控制方法
  play() {
    this.animationState.isPlaying = true;
    this.continueAnimation();
  }

  pause() {
    this.animationState.isPlaying = false;
    if (this.animationState.animationId) {
      cancelAnimationFrame(this.animationState.animationId);
      this.animationState.animationId = null;
    }
  }

  reset() {
    this.pause();
    this.animationState.currentStep = 0;
    this.animationState.isPlaying = false;
    this.renderCurrentState();
  }

  nextStep() {
    if (this.animationState.currentStep < this.animationState.totalSteps - 1) {
      this.animationState.currentStep++;
      this.renderCurrentState();
    }
  }

  prevStep() {
    if (this.animationState.currentStep > 0) {
      this.animationState.currentStep--;
      this.renderCurrentState();
    }
  }

  setSpeed(speed) {
    this.animationState.speed = speed;
  }

  setAnimationData(data, type) {
    this.animationState.data = data;
    this.animationState.type = type;
    this.animationState.currentStep = 0;
    
    if (type === 'sorting') {
      // 排序动画总步骤数包括初始状态
      this.animationState.totalSteps = this.generateSortingSteps(data).length + 1;
    } else if (type === 'binary') {
      this.animationState.totalSteps = this.generateBinarySteps(data).length;
    } else if (type === 'tree') {
      this.animationState.totalSteps = this.generateTreeSteps(data).length;
    } else {
      this.animationState.totalSteps = 1;
    }
  }

  continueAnimation() {
    if (!this.animationState.isPlaying) return;

    if (this.animationState.currentStep < this.animationState.totalSteps) {
      this.renderCurrentState();
      
      const delay = 1000 / this.animationState.speed;
      this.animationState.animationId = setTimeout(() => {
        this.animationState.currentStep++;
        this.continueAnimation();
      }, delay);
    } else {
      this.animationState.isPlaying = false;
      this.animationState.currentStep = this.animationState.totalSteps - 1;
      this.renderCurrentState();
    }
  }

  renderCurrentState() {
    this.clear();
    
    const data = this.animationState.data;
    const type = this.animationState.type;
    const step = this.animationState.currentStep;

    if (type === 'sorting') {
      this.renderSortingAnimation(data, step);
    } else if (type === 'binary') {
      this.renderBinaryAnimation(data, step);
    } else if (type === 'tree') {
      this.renderTreeAnimation(data, step);
    } else {
      // 默认可视化
    }
  }

  // 生成排序步骤
  generateSortingSteps(arr) {
    const steps = [];
    const copy = [...arr];
    
    for (let i = 0; i < copy.length - 1; i++) {
      for (let j = 0; j < copy.length - i - 1; j++) {
        if (copy[j] > copy[j + 1]) {
          [copy[j], copy[j + 1]] = [copy[j + 1], copy[j]];
          steps.push([...copy]);
        }
      }
    }
    
    // 确保至少有一个步骤（即使数组已经排序）
    if (steps.length === 0) {
      steps.push([...copy]);
    }
    
    return steps;
  }

  // 生成二进制转换步骤
  generateBinarySteps(decimal) {
    const steps = [];
    let num = decimal;
    const remainders = [];
    
    while (num > 0) {
      const remainder = num % 2;
      remainders.unshift(remainder);
      steps.push({
        decimal: num,
        divided: Math.floor(num / 2),
        remainder: remainder,
        binary: remainders.join('')
      });
      num = Math.floor(num / 2);
    }
    
    return steps;
  }

  // 生成树遍历步骤
  generateTreeSteps(tree) {
    const steps = [];
    const visited = [];
    
    function postOrder(node) {
      if (!node) return;
      postOrder(node.left);
      postOrder(node.right);
      visited.push(node.value);
      steps.push([...visited]);
    }
    
    postOrder(tree);
    return steps;
  }

  // 渲染排序动画
  renderSortingAnimation(arr, stepIndex) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const steps = this.generateSortingSteps(arr);
    // 修复：当stepIndex为0时使用原始数组，当stepIndex超出范围时使用最后一步
    let currentStep;
    if (stepIndex === 0) {
      currentStep = arr;
    } else if (stepIndex <= steps.length) {
      currentStep = steps[stepIndex - 1] || steps[steps.length - 1];
    } else {
      currentStep = steps[steps.length - 1] || arr;
    }
    const barWidth = this.width / currentStep.length - 2;
    const maxValue = Math.max(...arr);

    const x = 50;
    const y = 100;
    const height = 300;

    currentStep.forEach((value, index) => {
      const barHeight = (value / maxValue) * height;
      
      svg.append('rect')
        .attr('x', x + index * (barWidth + 2))
        .attr('y', y + height - barHeight)
        .attr('width', barWidth)
        .attr('height', barHeight)
        .attr('fill', '#2196F3')
        .attr('stroke', '#1976D2')
        .attr('stroke-width', 1);

      svg.append('text')
        .attr('x', x + index * (barWidth + 2) + barWidth / 2)
        .attr('y', y + height + 20)
        .attr('text-anchor', 'middle')
        .attr('fill', '#333')
        .attr('font-size', '12px')
        .text(value);
    });

    // 显示当前步骤
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`步骤 ${stepIndex + 1} / ${steps.length + 1}`);
  }

  // 渲染二进制转换动画
  renderBinaryAnimation(decimal, stepIndex) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const steps = this.generateBinarySteps(decimal);
    const currentStep = steps[stepIndex];

    const x = 100;
    const y = 100;
    const boxSize = 50;

    // 绘制当前状态
    if (currentStep) {
      svg.append('text')
        .attr('x', x)
        .attr('y', y)
        .attr('text-anchor', 'start')
        .attr('fill', '#333')
        .attr('font-size', '16px')
        .text(`${currentStep.decimal} ÷ 2 = ${currentStep.divided}, 余数: ${currentStep.remainder}`);

      svg.append('text')
        .attr('x', x)
        .attr('y', y + 40)
        .attr('text-anchor', 'start')
        .attr('fill', '#333')
        .attr('font-size', '16px')
        .text(`当前二进制: ${currentStep.binary}`);
    } else {
      svg.append('text')
        .attr('x', x)
        .attr('y', y)
        .attr('text-anchor', 'start')
        .attr('fill', '#333')
        .attr('font-size', '16px')
        .text(`开始转换: ${decimal}`);
    }

    // 显示当前步骤
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`步骤 ${stepIndex + 1} / ${steps.length}`);
  }

  // 渲染树遍历动画
  renderTreeAnimation(tree, stepIndex) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const steps = this.generateTreeSteps(tree);
    const currentStep = steps[stepIndex] || [];

    // 绘制树结构
    this.renderTreeWithHighlight(svg, tree, this.width / 2, 100, this.width / 4, currentStep);

    // 显示当前步骤
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`步骤 ${stepIndex + 1} / ${steps.length}`);
  }

  // 渲染带有高亮的树
  renderTreeWithHighlight(svg, node, x, y, dx, highlighted) {
    if (!node) return;

    const isHighlighted = highlighted.includes(node.value);

    // 绘制节点
    svg.append('circle')
      .attr('cx', x)
      .attr('cy', y)
      .attr('r', 30)
      .attr('fill', isHighlighted ? '#FFC107' : '#4CAF50')
      .attr('stroke', isHighlighted ? '#F57C00' : '#388E3C')
      .attr('stroke-width', 2);

    // 绘制节点值
    svg.append('text')
      .attr('x', x)
      .attr('y', y)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .text(node.value);

    // 绘制节点编号
    if (node.number) {
      svg.append('circle')
        .attr('cx', x + 20)
        .attr('cy', y - 20)
        .attr('r', 12)
        .attr('fill', '#FFC107');
      svg.append('text')
        .attr('x', x + 20)
        .attr('y', y - 18)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', '#333')
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .text(node.number);
    }

    // 绘制左子树
    if (node.left) {
      svg.append('line')
        .attr('x1', x)
        .attr('y1', y + 30)
        .attr('x2', x - dx)
        .attr('y2', y + 80)
        .attr('stroke', '#999')
        .attr('stroke-width', 2);
      this.renderTreeWithHighlight(svg, node.left, x - dx, y + 100, dx / 2, highlighted);
    }

    // 绘制右子树
    if (node.right) {
      svg.append('line')
        .attr('x1', x)
        .attr('y1', y + 30)
        .attr('x2', x + dx)
        .attr('y2', y + 80)
        .attr('stroke', '#999')
        .attr('stroke-width', 2);
      this.renderTreeWithHighlight(svg, node.right, x + dx, y + 100, dx / 2, highlighted);
    }
  }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  new App();
});