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

  async solveProblem() {
    const problemText = this.problemInput.value.trim();
    
    if (!problemText) {
      this.showError('请输入问题描述');
      return;
    }

    try {
      // 显示加载状态
      this.solutionOutput.innerHTML = '<div style="padding: 20px; text-align: center; color: #666;">正在分析问题...<br><br><div class="loading-spinner"></div></div>';
      
      // 解析问题（现在是异步的）
      const parsedProblem = await this.parser.parse(problemText);
      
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
    
    // 如果是API增强解析，添加标记
    if (solution.apiEnhanced) {
      output += '<div style="margin-top: 20px; text-align: right;"><span class="api-enhanced">API增强解析</span></div>';
    }
    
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
      
      // 获取排序算法类型
      const algorithm = solution.parameters ? solution.parameters.algorithm : 'bubble';
      this.visualizer.setAnimationData(numbers, 'sorting', algorithm);
      this.visualizer.renderCurrentState();
    } else if (problem.type === 'algorithm' && (problem.normalizedText.includes('搜索') || problem.normalizedText.includes('查找'))) {
      // 查找问题可视化
      const array = problem.parameters.numbers || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const target = array[Math.floor(Math.random() * array.length)];
      const type = problem.normalizedText.includes('二分') ? 'binary' : 'linear';
      this.visualizer.setAnimationData({ type, array, target }, 'search');
      this.visualizer.renderCurrentState();
    } else if (problem.type === 'computerBasic' && problem.normalizedText.includes('二进制')) {
      const decimal = problem.parameters.numbers ? problem.parameters.numbers[0] : 42;
      this.visualizer.setAnimationData(decimal, 'binary');
      this.visualizer.renderCurrentState();
    } else if (problem.type === 'tree') {
      const treeData = solution.parameters || this.visualizer.generateSampleTree();
      this.visualizer.setAnimationData(treeData, 'tree');
      this.visualizer.renderCurrentState();
    } else if (problem.type === 'linkedList') {
      // 链表问题可视化
      const params = solution.parameters || { type: 'reverse', nodes: [1, 2, 3, 4, 5] };
      this.visualizer.setAnimationData(params, 'linkedList');
      this.visualizer.renderCurrentState();
    } else if (problem.type === 'stack') {
      // 栈问题可视化
      const params = solution.parameters || { type: 'operation', operations: ['push(1)', 'push(2)', 'pop()'], expected: [] };
      this.visualizer.setAnimationData(params, 'stack');
      this.visualizer.renderCurrentState();
    } else if (problem.type === 'graph') {
      // 图问题可视化
      const params = solution.parameters || {
        type: 'dfs',
        graph: {
          vertices: ['A', 'B', 'C', 'D', 'E', 'F'],
          edges: [
            ['A', 'B'],
            ['A', 'C'],
            ['B', 'D'],
            ['B', 'E'],
            ['C', 'F']
          ]
        },
        start: 'A'
      };
      this.visualizer.setAnimationData(params, 'graph');
      this.visualizer.renderCurrentState();
    } else if (problem.type === 'dataStructure') {
      if (problem.normalizedText.includes('顺序表') || (problem.normalizedText.includes('删除') && problem.normalizedText.includes('移动'))) {
        // 顺序表问题可视化
        const sampleData = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        this.visualizer.setAnimationData(sampleData, 'sorting');
        this.visualizer.renderCurrentState();
      } else if (problem.normalizedText.includes('循环队列') || (problem.normalizedText.includes('队列') && problem.normalizedText.includes('长度'))) {
        // 循环队列问题可视化
        const params = solution.parameters || { arrayLength: 21, front: 8, rear: 3, length: 16 };
        this.visualizer.setAnimationData(params, 'circularQueue');
        this.visualizer.renderCurrentState();
      } else if (problem.normalizedText.includes('哈希') || problem.normalizedText.includes('hash')) {
        // 哈希表问题可视化
        const params = {
          type: 'insert',
          size: 10,
          keys: [15, 25, 35, 45, 55],
          collisionStrategy: 'linear'
        };
        this.visualizer.setAnimationData(params, 'hash');
        this.visualizer.renderCurrentState();
      } else {
        // 默认可视化步骤
        this.visualizer.visualize(solution.steps);
      }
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
      algorithm: ['算法', '排序', '搜索', '查找', '遍历'],
      dataStructure: ['数据结构', '数组', '链表', '树', '图', '顺序表', '删除', '移动', '栈', '队列'],
      computerBasic: ['计算机基础', '二进制', '内存', 'CPU'],
      tree: ['二叉树', '树', '遍历', '节点', '叶子', '根节点', '子树'],
      linkedList: ['链表', '单链表', '双链表', '循环链表', '头插法', '尾插法', '反转链表'],
      stack: ['栈', '入栈', '出栈', '括号匹配', '表达式求值'],
      graph: ['图', 'dfs', 'bfs', '深度优先', '广度优先', '最短路径', '最小生成树', 'dijkstra', 'floyd', 'prim', 'kruskal']
    };
    this.apiEndpoint = 'https://api.example.com/fuzzy-search'; // 模拟API端点
  }

  async parse(problemText) {
    const normalizedText = problemText.toLowerCase().trim();
    
    // 尝试调用API进行模糊搜索
    try {
      const apiResult = await this.callFuzzySearchAPI(problemText);
      if (apiResult.success) {
        return {
          type: apiResult.type,
          originalText: problemText,
          parameters: apiResult.parameters || this.extractParameters(normalizedText),
          normalizedText,
          apiEnhanced: true
        };
      }
    } catch (error) {
      console.log('API调用失败，使用本地解析:', error.message);
    }
    
    // API调用失败时使用本地解析
    const type = this.determineProblemType(normalizedText);
    const params = this.extractParameters(normalizedText);
    
    return {
      type,
      originalText: problemText,
      parameters: params,
      normalizedText,
      apiEnhanced: false
    };
  }

  async callFuzzySearchAPI(problemText) {
    // 模拟API调用
    return new Promise((resolve) => {
      // 模拟网络延迟
      setTimeout(() => {
        // 模拟API响应
        const mockResponse = this.generateMockAPIResponse(problemText);
        resolve(mockResponse);
      }, 300);
    });
  }

  generateMockAPIResponse(problemText) {
    const text = problemText.toLowerCase();
    
    // 模拟API的模糊搜索逻辑
    if (text.includes('排序') || text.includes('sort')) {
      return {
        success: true,
        type: 'algorithm',
        parameters: {
          algorithm: 'bubble',
          array: this.extractArrayFromText(text) || [5, 2, 9, 1, 5, 6]
        }
      };
    } else if (text.includes('查找') || text.includes('搜索') || text.includes('find')) {
      return {
        success: true,
        type: 'algorithm',
        parameters: {
          type: 'binary',
          array: this.extractArrayFromText(text) || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
          target: this.extractTargetFromText(text) || 7
        }
      };
    } else if (text.includes('树') || text.includes('tree')) {
      return {
        success: true,
        type: 'tree',
        parameters: {
          type: 'traversal',
          traversalType: 'preorder'
        }
      };
    } else if (text.includes('图') || text.includes('graph')) {
      return {
        success: true,
        type: 'graph',
        parameters: {
          type: 'dfs',
          start: 'A'
        }
      };
    } else {
      return {
        success: false,
        message: 'No matching problem type found'
      };
    }
  }

  extractArrayFromText(text) {
    const arrayMatch = text.match(/\[(.*?)\]/);
    if (arrayMatch) {
      return arrayMatch[1].split(',').map(item => parseInt(item.trim())).filter(item => !isNaN(item));
    }
    return null;
  }

  extractTargetFromText(text) {
    const targetMatch = text.match(/查找\s*(\d+)|搜索\s*(\d+)|find\s*(\d+)/i);
    if (targetMatch) {
      return parseInt(targetMatch[1] || targetMatch[2] || targetMatch[3]);
    }
    return null;
  }

  determineProblemType(text) {
    if (this.keywords.tree.some(keyword => text.includes(keyword.toLowerCase()))) {
      return 'tree';
    }
    if (this.keywords.linkedList.some(keyword => text.includes(keyword.toLowerCase()))) {
      return 'linkedList';
    }
    if (this.keywords.stack.some(keyword => text.includes(keyword.toLowerCase()))) {
      return 'stack';
    }
    if (this.keywords.graph.some(keyword => text.includes(keyword.toLowerCase()))) {
      return 'graph';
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
      linkedList: this.solveLinkedListProblem.bind(this),
      stack: this.solveStackProblem.bind(this),
      graph: this.solveGraphProblem.bind(this),
      general: this.solveGeneral.bind(this)
    };
  }

  solve(problem) {
    const strategy = this.strategies[problem.type] || this.strategies.general;
    const solution = strategy(problem);
    // 添加 API 增强标记
    if (problem.apiEnhanced) {
      solution.apiEnhanced = true;
    }
    return solution;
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
    
    // 提取排序算法类型
    const text = problem.normalizedText;
    let algorithm = 'bubble';
    
    if (text.includes('选择排序')) {
      algorithm = 'selection';
    } else if (text.includes('插入排序')) {
      algorithm = 'insertion';
    } else if (text.includes('快速排序')) {
      algorithm = 'quick';
    } else if (text.includes('归并排序')) {
      algorithm = 'merge';
    } else if (text.includes('堆排序')) {
      algorithm = 'heap';
    }
    
    let stepsDetails = '';
    switch (algorithm) {
      case 'selection':
        stepsDetails = this.generateSelectionSortSteps([...numbers]);
        break;
      case 'insertion':
        stepsDetails = this.generateInsertionSortSteps([...numbers]);
        break;
      case 'quick':
        stepsDetails = this.generateQuickSortSteps([...numbers]);
        break;
      case 'merge':
        stepsDetails = this.generateMergeSortSteps([...numbers]);
        break;
      case 'heap':
        stepsDetails = this.generateHeapSortSteps([...numbers]);
        break;
      default:
        stepsDetails = this.generateBubbleSortSteps([...numbers]);
    }
    
    const sortedNumbers = [...numbers].sort((a, b) => a - b);
    
    return {
      steps: [
        { id: 1, description: '识别排序问题', details: `需要对数组 ${numbers.join(', ')} 进行排序` },
        { id: 2, description: '选择排序算法', details: `使用${this.getAlgorithmName(algorithm)}算法` },
        { id: 3, description: '排序过程', details: stepsDetails },
        { id: 4, description: '排序结果', details: `排序后: ${sortedNumbers.join(', ')}` }
      ],
      solution: `数组已成功排序: ${sortedNumbers.join(', ')}`,
      parameters: {
        algorithm,
        original: numbers,
        sorted: sortedNumbers
      }
    };
  }
  
  getAlgorithmName(algorithm) {
    const names = {
      bubble: '冒泡排序',
      selection: '选择排序',
      insertion: '插入排序',
      quick: '快速排序',
      merge: '归并排序',
      heap: '堆排序'
    };
    return names[algorithm] || '冒泡排序';
  }

  solveSearchProblem(problem) {
    const text = problem.originalText;
    // 从用户输入中提取数组和目标值
    let numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    let target = 7;
    
    // 尝试从输入文本中提取数组
    const arrayMatch = text.match(/数组\s*\[(.*?)\]/);
    if (arrayMatch) {
      numbers = arrayMatch[1].split(',').map(item => parseInt(item.trim())).filter(item => !isNaN(item));
    }
    
    // 尝试从输入文本中提取目标值
    const targetMatch = text.match(/查找\s*(\d+)/);
    if (targetMatch) {
      target = parseInt(targetMatch[1]);
    }
    
    // 选择搜索算法（有序数组使用二分查找）
    const isSorted = numbers.every((value, index, array) => index === 0 || array[index - 1] <= value);
    const algorithm = isSorted ? '二分查找' : '线性搜索';
    
    return {
      steps: [
        { id: 1, description: '识别搜索问题', details: `在数组 ${numbers.join(', ')} 中搜索元素 ${target}` },
        { id: 2, description: '选择搜索算法', details: `使用${algorithm}算法` },
        { id: 3, description: '搜索过程', details: isSorted ? this.generateBinarySearchSteps(numbers, target) : this.generateLinearSearchSteps(numbers, target) },
        { id: 4, description: '搜索结果', details: `元素 ${target} 位于索引 ${numbers.indexOf(target)}` }
      ],
      solution: `元素 ${target} 已找到，位于索引 ${numbers.indexOf(target)}`,
      parameters: {
        type: isSorted ? 'binary' : 'linear',
        array: numbers,
        target: target
      }
    };
  }

  solveDataStructure(problem) {
    const text = problem.normalizedText;
    
    if (text.includes('顺序表') || (text.includes('删除') && text.includes('移动'))) {
      return this.solveSequentialListProblem(problem);
    } else if (text.includes('循环队列') || (text.includes('队列') && text.includes('长度'))) {
      return this.solveCircularQueueProblem(problem);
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

  solveCircularQueueProblem(problem) {
    const text = problem.originalText;
    
    // 提取参数
    let arrayLength = 21;
    let front = 8;
    let rear = 3;
    
    // 提取数组长度
    const arrayLengthMatch = text.match(/数组A\[(\d+)\]/);
    if (arrayLengthMatch) {
      arrayLength = parseInt(arrayLengthMatch[1]);
    }
    
    // 提取front和rear的值
    const valuesMatch = text.match(/front和rear的值分别为(\d+)和(\d+)/);
    if (valuesMatch) {
      front = parseInt(valuesMatch[1]);
      rear = parseInt(valuesMatch[2]);
    } else {
      // 尝试其他匹配模式
      const frontMatch = text.match(/front.*?(\d+)/);
      const rearMatch = text.match(/rear.*?(\d+)/);
      if (frontMatch) {
        front = parseInt(frontMatch[1]);
      }
      if (rearMatch) {
        rear = parseInt(rearMatch[1]);
      }
    }
    
    // 计算循环队列长度
    let length;
    if (rear >= front) {
      length = rear - front;
    } else {
      length = (arrayLength - front) + rear;
    }
    
    return {
      steps: [
        { id: 1, description: '分析循环队列特性', details: '循环队列是一种特殊的队列，当队尾到达数组末尾时，会绕到数组开头' },
        { id: 2, description: '确定计算公式', details: '当rear >= front时，长度 = rear - front；当rear < front时，长度 = (数组长度 - front) + rear' },
        { id: 3, description: '代入参数计算', details: `数组长度=${arrayLength}, front=${front}, rear=${rear}。因为rear < front，所以长度 = (${arrayLength} - ${front}) + ${rear} = ${arrayLength - front} + ${rear} = ${length}` },
        { id: 4, description: '验证结果', details: `计算结果为${length}，符合循环队列长度计算规则` }
      ],
      solution: length.toString(),
      parameters: {
        arrayLength,
        front,
        rear,
        length
      }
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

  generateSelectionSortSteps(arr) {
    const steps = [];
    const copy = [...arr];
    
    for (let i = 0; i < copy.length - 1; i++) {
      let minIndex = i;
      for (let j = i + 1; j < copy.length; j++) {
        if (copy[j] < copy[minIndex]) {
          minIndex = j;
        }
      }
      if (minIndex !== i) {
        [copy[i], copy[minIndex]] = [copy[minIndex], copy[i]];
        steps.push(`选择并交换: ${copy.join(', ')}`);
      }
    }
    
    return steps.join('\n');
  }

  generateInsertionSortSteps(arr) {
    const steps = [];
    const copy = [...arr];
    
    for (let i = 1; i < copy.length; i++) {
      const key = copy[i];
      let j = i - 1;
      while (j >= 0 && copy[j] > key) {
        copy[j + 1] = copy[j];
        j--;
      }
      copy[j + 1] = key;
      steps.push(`插入元素: ${copy.join(', ')}`);
    }
    
    return steps.join('\n');
  }

  generateQuickSortSteps(arr) {
    const steps = [];
    
    function quickSort(arr, low, high) {
      if (low < high) {
        const pivotIndex = partition(arr, low, high);
        quickSort(arr, low, pivotIndex - 1);
        quickSort(arr, pivotIndex + 1, high);
      }
    }
    
    function partition(arr, low, high) {
      const pivot = arr[high];
      let i = low - 1;
      for (let j = low; j < high; j++) {
        if (arr[j] < pivot) {
          i++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
      }
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      steps.push(`分区后: ${arr.join(', ')}`);
      return i + 1;
    }
    
    const copy = [...arr];
    quickSort(copy, 0, copy.length - 1);
    return steps.join('\n');
  }

  generateMergeSortSteps(arr) {
    const steps = [];
    
    function mergeSort(arr) {
      if (arr.length <= 1) return arr;
      
      const mid = Math.floor(arr.length / 2);
      const left = mergeSort(arr.slice(0, mid));
      const right = mergeSort(arr.slice(mid));
      const merged = merge(left, right);
      steps.push(`合并后: ${merged.join(', ')}`);
      return merged;
    }
    
    function merge(left, right) {
      const result = [];
      let i = 0, j = 0;
      while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) {
          result.push(left[i]);
          i++;
        } else {
          result.push(right[j]);
          j++;
        }
      }
      return result.concat(left.slice(i)).concat(right.slice(j));
    }
    
    mergeSort([...arr]);
    return steps.join('\n');
  }

  generateHeapSortSteps(arr) {
    const steps = [];
    const copy = [...arr];
    
    function heapify(arr, n, i) {
      let largest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      
      if (left < n && arr[left] > arr[largest]) {
        largest = left;
      }
      if (right < n && arr[right] > arr[largest]) {
        largest = right;
      }
      if (largest !== i) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        heapify(arr, n, largest);
      }
    }
    
    const n = copy.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      heapify(copy, n, i);
    }
    steps.push(`建堆后: ${copy.join(', ')}`);
    
    for (let i = n - 1; i > 0; i--) {
      [copy[0], copy[i]] = [copy[i], copy[0]];
      steps.push(`交换堆顶: ${copy.join(', ')}`);
      heapify(copy, i, 0);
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

  generateBinarySearchSteps(arr, target) {
    const steps = [];
    let left = 0;
    let right = arr.length - 1;
    
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      steps.push(`左边界: ${left}, 右边界: ${right}, 中间索引: ${mid}, 中间值: ${arr[mid]} ${arr[mid] === target ? '✓ 找到目标' : arr[mid] < target ? '✗ 目标在右半部分' : '✗ 目标在左半部分'}`);
      if (arr[mid] === target) break;
      if (arr[mid] < target) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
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
    } else if (text.includes('遍历')) {
      return this.solveTreeTraversalProblem(problem);
    } else if (text.includes('堆') && (text.includes('调整') || text.includes('最大堆') || text.includes('最小堆'))) {
      return this.solveHeapAdjustmentProblem(problem);
    } else if (text.includes('堆')) {
      return this.solveHeapProblem(problem);
    } else if (text.includes('BST') || text.includes('二叉搜索树')) {
      return this.solveBSTProblem(problem);
    } else if (text.includes('完全二叉树') || text.includes('叶子节点') || text.includes('节点个数')) {
      return this.solveCompleteBinaryTreeProblem(problem);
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

  solveHeapAdjustmentProblem(problem) {
    const text = problem.originalText;
    
    // 提取关键字序列
    const sequenceMatch = text.match(/\(([^)]+)\)/);
    
    if (sequenceMatch) {
      const sequenceStr = sequenceMatch[1];
      const sequence = sequenceStr.split(',').map(item => parseInt(item.trim())).filter(item => !isNaN(item));
      
      // 构建最大堆
      const maxHeap = this.buildMaxHeap([...sequence]);
      const maxHeapStr = maxHeap.join(', ');
      
      return {
        steps: [
          { id: 1, description: '分析堆调整问题', details: '需要将给定的关键字序列调整为最大堆' },
          { id: 2, description: '初始序列', details: `原始序列: ${sequence.join(', ')}` },
          { id: 3, description: '构建最大堆过程', details: this.generateHeapAdjustmentSteps(sequence) },
          { id: 4, description: '调整结果', details: `调整为最大堆后的序列: ${maxHeapStr}` }
        ],
        solution: maxHeapStr,
        parameters: {
          type: 'heapAdjustment',
          originalSequence: sequence,
          maxHeap: maxHeap
        }
      };
    }
    
    return {
      steps: [
        { id: 1, description: '识别堆调整问题', details: problem.originalText },
        { id: 2, description: '分析问题需求', details: '需要将给定的关键字序列调整为最大堆' },
        { id: 3, description: '构建最大堆', details: '从最后一个非叶子节点开始，自下而上进行调整' },
        { id: 4, description: '调整结果', details: '生成调整后的最大堆序列' }
      ],
      solution: '堆调整问题已分析，需要根据具体序列计算调整结果'
    };
  }

  buildMaxHeap(arr) {
    const n = arr.length;
    
    // 从最后一个非叶子节点开始，自下而上调整
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      this.heapify(arr, n, i, 'max');
    }
    
    return arr;
  }

  generateHeapAdjustmentSteps(arr) {
    const steps = [];
    const copy = [...arr];
    const n = copy.length;
    
    steps.push(`初始序列: ${copy.join(', ')}`);
    
    // 从最后一个非叶子节点开始，自下而上调整
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      steps.push(`处理节点 ${i} (值: ${copy[i]})`);
      this.heapify(copy, n, i, 'max');
      steps.push(`调整后: ${copy.join(', ')}`);
    }
    
    return steps.join('\n');
  }

  solveCompleteBinaryTreeProblem(problem) {
    const text = problem.originalText;
    
    // 提取问题参数
    const levelMatch = text.match(/第(\d+)层/);
    const leafMatch = text.match(/有(\d+)个叶子结点/);
    
    if (levelMatch && leafMatch) {
      const level = parseInt(levelMatch[1]);
      const leafCount = parseInt(leafMatch[1]);
      
      // 计算最大节点数
      const maxNodes = this.calculateMaxNodesForCompleteBinaryTree(level, leafCount);
      
      return {
        steps: [
          { id: 1, description: '分析完全二叉树性质', details: '完全二叉树除最后一层外，其他层节点数达到最大值，最后一层节点从左到右连续排列' },
          { id: 2, description: '计算前n-1层节点数', details: `前${level}层（第0到第${level-1}层）的节点数为2^${level} - 1 = ${Math.pow(2, level) - 1}个` },
          { id: 3, description: '分析第n层结构', details: `第${level}层最多有2^${level} = ${Math.pow(2, level)}个节点，其中有${leafCount}个叶子节点，因此有${Math.pow(2, level) - leafCount}个非叶子节点` },
          { id: 4, description: '计算第n+1层节点数', details: `非叶子节点最多有2个子节点，因此第${level+1}层最多有${(Math.pow(2, level) - leafCount) * 2}个节点` },
          { id: 5, description: '计算总节点数', details: `总节点数最多为${Math.pow(2, level) - 1} + ${Math.pow(2, level)} + ${(Math.pow(2, level) - leafCount) * 2} = ${maxNodes}` }
        ],
        solution: maxNodes.toString(),
        parameters: {
          type: 'completeBinaryTree',
          level: level,
          leafCount: leafCount,
          maxNodes: maxNodes
        }
      };
    }
    
    return {
      steps: [
        { id: 1, description: '识别完全二叉树问题', details: problem.originalText },
        { id: 2, description: '分析问题需求', details: '需要根据完全二叉树的性质计算节点个数' },
        { id: 3, description: '应用完全二叉树性质', details: '利用完全二叉树的层级节点数规律进行计算' },
        { id: 4, description: '计算结果', details: '根据给定条件计算最大节点数' }
      ],
      solution: '完全二叉树问题已分析，需要根据具体参数计算节点个数'
    };
  }

  calculateMaxNodesForCompleteBinaryTree(level, leafCount) {
    // 前level层的节点数
    const prevLevelsNodes = Math.pow(2, level) - 1;
    // 第level层的节点数（最多）
    const currentLevelNodes = Math.pow(2, level);
    // 第level层的非叶子节点数
    const nonLeafCount = currentLevelNodes - leafCount;
    // 第level+1层的最大节点数
    const nextLevelNodes = nonLeafCount * 2;
    // 总节点数
    return prevLevelsNodes + currentLevelNodes + nextLevelNodes;
  }

  solveTreeTraversalProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析二叉树遍历问题', details: '二叉树遍历是按照一定的顺序访问树中的所有节点' },
        { id: 2, description: '遍历方式分析', details: '前序遍历：根→左→右；中序遍历：左→根→右；后序遍历：左→右→根；层次遍历：从上到下，从左到右' },
        { id: 3, description: '算法实现', details: '前序、中序、后序遍历使用递归实现；层次遍历使用队列实现' },
        { id: 4, description: '复杂度分析', details: '时间复杂度：O(n)，空间复杂度：O(h)，其中h是树的高度' }
      ],
      solution: '已完成二叉树遍历分析',
      parameters: {
        type: 'traversal',
        traversalType: 'preorder',
        tree: {
          value: 'A',
          left: {
            value: 'B',
            left: {
              value: 'D'
            },
            right: {
              value: 'E'
            }
          },
          right: {
            value: 'C',
            right: {
              value: 'F'
            }
          }
        }
      }
    };
  }

  solveHeapProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析堆问题', details: '堆是一种特殊的完全二叉树，分为最大堆和最小堆' },
        { id: 2, description: '堆的性质', details: '最大堆：父节点的值大于等于子节点的值；最小堆：父节点的值小于等于子节点的值' },
        { id: 3, description: '堆操作', details: '建堆：将无序数组转换为堆；插入：将元素插入堆并调整；删除：删除堆顶元素并调整' },
        { id: 4, description: '复杂度分析', details: '建堆：O(n)，插入：O(log n)，删除：O(log n)' }
      ],
      solution: '已完成堆分析',
      parameters: {
        type: 'heap',
        heapType: 'max',
        elements: [4, 10, 3, 5, 1, 2]
      }
    };
  }

  solveBSTProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析二叉搜索树问题', details: '二叉搜索树是一种特殊的二叉树，左子树的所有节点值小于根节点，右子树的所有节点值大于根节点' },
        { id: 2, description: 'BST操作', details: '插入：按照BST性质插入节点；删除：处理三种情况（叶子节点、只有一个子节点、有两个子节点）；查找：按照BST性质查找节点' },
        { id: 3, description: '算法实现', details: '插入、删除、查找操作都可以递归或迭代实现' },
        { id: 4, description: '复杂度分析', details: '平均时间复杂度：O(log n)，最坏时间复杂度：O(n)（当树退化为链表时）' }
      ],
      solution: '已完成二叉搜索树分析',
      parameters: {
        type: 'bst',
        operation: 'insert',
        tree: {
          value: 50,
          left: {
            value: 30,
            left: {
              value: 20
            },
            right: {
              value: 40
            }
          },
          right: {
            value: 70,
            right: {
              value: 80
            }
          }
        },
        value: 60
      }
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

  solveLinkedListProblem(problem) {
    const text = problem.normalizedText;
    
    if (text.includes('反转链表')) {
      return this.solveReverseLinkedListProblem(problem);
    } else if (text.includes('头插法') || text.includes('尾插法')) {
      return this.solveLinkedListInsertionProblem(problem);
    } else if (text.includes('删除')) {
      return this.solveLinkedListDeletionProblem(problem);
    }
    
    return {
      steps: [
        { id: 1, description: '识别链表问题', details: problem.originalText },
        { id: 2, description: '分析链表特性', details: '链表是一种线性数据结构，通过指针连接节点' },
        { id: 3, description: '解决方案', details: '根据具体问题提供链表操作的详细解答' },
        { id: 4, description: '验证结果', details: '确保解答的正确性' }
      ],
      solution: '链表问题已分析，需要根据具体操作提供详细解决方案'
    };
  }

  solveReverseLinkedListProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析反转链表问题', details: '反转链表是将链表的指针方向全部反转，使头变尾，尾变头' },
        { id: 2, description: '算法设计', details: '使用三个指针：prev（前一个节点）、current（当前节点）、next（下一个节点）' },
        { id: 3, description: '实现步骤', details: '1. 初始化prev为null，current为头节点；2. 遍历链表，保存next节点，将current.next指向prev；3. 移动prev和current指针；4. 遍历结束后，prev为新的头节点' },
        { id: 4, description: '复杂度分析', details: '时间复杂度：O(n)，空间复杂度：O(1)' }
      ],
      solution: '已完成反转链表分析',
      parameters: {
        type: 'reverse',
        nodes: [1, 2, 3, 4, 5]
      }
    };
  }

  solveLinkedListInsertionProblem(problem) {
    const text = problem.normalizedText;
    const method = text.includes('头插法') ? '头插法' : '尾插法';
    
    return {
      steps: [
        { id: 1, description: '分析链表插入问题', details: `${method}是向链表中插入节点的一种方法` },
        { id: 2, description: '算法设计', details: method === '头插法' ? '新节点指向当前头节点，然后更新头节点为新节点' : '遍历到链表尾部，将尾节点的next指向新节点' },
        { id: 3, description: '实现步骤', details: method === '头插法' ? '1. 新节点.next = head；2. head = 新节点' : '1. 遍历到tail；2. tail.next = 新节点；3. tail = 新节点' },
        { id: 4, description: '复杂度分析', details: method === '头插法' ? '时间复杂度：O(1)' : '时间复杂度：O(n)' }
      ],
      solution: `已完成${method}分析`,
      parameters: {
        type: method === '头插法' ? 'headInsert' : 'tailInsert',
        nodes: [1, 2, 3, 4, 5],
        newNode: 6
      }
    };
  }

  solveLinkedListDeletionProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析链表删除问题', details: '删除链表中的指定节点' },
        { id: 2, description: '算法设计', details: '1. 找到要删除节点的前一个节点prev；2. prev.next = prev.next.next；3. 释放要删除节点的内存' },
        { id: 3, description: '实现步骤', details: '1. 特殊情况：删除头节点；2. 一般情况：遍历找到prev；3. 执行删除操作' },
        { id: 4, description: '复杂度分析', details: '时间复杂度：O(n)，空间复杂度：O(1)' }
      ],
      solution: '已完成链表删除分析',
      parameters: {
        type: 'delete',
        nodes: [1, 2, 3, 4, 5],
        target: 3
      }
    };
  }

  solveStackProblem(problem) {
    const text = problem.normalizedText;
    
    if (text.includes('括号匹配')) {
      return this.solveBracketMatchingProblem(problem);
    } else if (text.includes('入栈') || text.includes('出栈')) {
      return this.solveStackOperationProblem(problem);
    }
    
    return {
      steps: [
        { id: 1, description: '识别栈问题', details: problem.originalText },
        { id: 2, description: '分析栈特性', details: '栈是一种后进先出（LIFO）的数据结构' },
        { id: 3, description: '解决方案', details: '根据具体问题提供栈操作的详细解答' },
        { id: 4, description: '验证结果', details: '确保解答的正确性' }
      ],
      solution: '栈问题已分析，需要根据具体操作提供详细解决方案'
    };
  }

  solveBracketMatchingProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析括号匹配问题', details: '检查字符串中的括号是否匹配' },
        { id: 2, description: '算法设计', details: '使用栈：遇到左括号入栈，遇到右括号出栈并检查匹配' },
        { id: 3, description: '实现步骤', details: '1. 遍历字符串；2. 左括号入栈；3. 右括号出栈并检查；4. 遍历结束后检查栈是否为空' },
        { id: 4, description: '复杂度分析', details: '时间复杂度：O(n)，空间复杂度：O(n)' }
      ],
      solution: '已完成括号匹配分析',
      parameters: {
        type: 'bracketMatching',
        expression: '{[()]}'
      }
    };
  }

  solveStackOperationProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析栈操作问题', details: '模拟栈的入栈和出栈操作' },
        { id: 2, description: '算法设计', details: '使用数组模拟栈，push操作入栈，pop操作出栈' },
        { id: 3, description: '实现步骤', details: '1. 初始化空栈；2. 执行入栈操作；3. 执行出栈操作；4. 检查栈状态' },
        { id: 4, description: '验证结果', details: '确保栈操作的正确性' }
      ],
      solution: '已完成栈操作分析',
      parameters: {
        type: 'operation',
        operations: ['push(1)', 'push(2)', 'pop()', 'push(3)', 'pop()', 'pop()'],
        expected: []
      }
    };
  }

  solveGraphProblem(problem) {
    const text = problem.normalizedText;
    
    if (text.includes('dfs') || text.includes('深度优先')) {
      return this.solveGraphDFSProblem(problem);
    } else if (text.includes('bfs') || text.includes('广度优先')) {
      return this.solveGraphBFSProblem(problem);
    } else if (text.includes('最短路径')) {
      return this.solveShortestPathProblem(problem);
    } else if (text.includes('最小生成树')) {
      return this.solveMinimumSpanningTreeProblem(problem);
    } else if (text.includes('邻接表') || text.includes('边结点')) {
      return this.solveGraphAdjacencyListProblem(problem);
    } else if (text.includes('度') || text.includes('入度') || text.includes('出度')) {
      return this.solveGraphDegreeProblem(problem);
    }
    
    return {
      steps: [
        { id: 1, description: '识别图问题', details: problem.originalText },
        { id: 2, description: '分析图特性', details: '图是由顶点和边组成的非线性数据结构' },
        { id: 3, description: '解决方案', details: '根据具体问题提供图算法的详细解答' },
        { id: 4, description: '验证结果', details: '确保解答的正确性' }
      ],
      solution: '图问题已分析，需要根据具体算法提供详细解决方案'
    };
  }

  solveGraphDegreeProblem(problem) {
    const text = problem.originalText;
    
    // 提取顶点数
    const vertexMatch = text.match(/(\d+)个顶点|n个顶点/i);
    
    if (vertexMatch) {
      const hasN = text.includes('n个') || text.includes('N个');
      const vertexCount = hasN ? 'n' : vertexMatch[1];
      
      // 计算有向图中每个顶点的度的最大值
      // 有向图中，一个顶点的度 = 入度 + 出度
      // 最大入度：其他n-1个顶点都指向该顶点，所以入度最大为n-1
      // 最大出度：该顶点指向其他n-1个顶点，所以出度最大为n-1
      // 因此，度的最大值为 (n-1) + (n-1) = 2n-2
      const maxDegree = hasN ? '2n-2' : (2 * parseInt(vertexCount) - 2).toString();
      
      return {
        steps: [
          { id: 1, description: '分析有向图顶点度的概念', details: '有向图中，顶点的度包括入度和出度，度 = 入度 + 出度' },
          { id: 2, description: '计算最大入度', details: `一个顶点最多可以接收其他${hasN ? 'n-1' : parseInt(vertexCount)-1}个顶点的指向，因此最大入度为${hasN ? 'n-1' : parseInt(vertexCount)-1}` },
          { id: 3, description: '计算最大出度', details: `一个顶点最多可以指向其他${hasN ? 'n-1' : parseInt(vertexCount)-1}个顶点，因此最大出度为${hasN ? 'n-1' : parseInt(vertexCount)-1}` },
          { id: 4, description: '计算度的最大值', details: `度的最大值 = 最大入度 + 最大出度 = ${hasN ? 'n-1' : parseInt(vertexCount)-1} + ${hasN ? 'n-1' : parseInt(vertexCount)-1} = ${maxDegree}` }
        ],
        solution: maxDegree,
        parameters: {
          type: 'degree',
          vertexCount: vertexCount,
          maxDegree: maxDegree
        }
      };
    }
    
    return {
      steps: [
        { id: 1, description: '识别顶点度问题', details: problem.originalText },
        { id: 2, description: '分析度的概念', details: '在有向图中，顶点的度包括入度和出度' },
        { id: 3, description: '计算最大度', details: '根据顶点数计算每个顶点的最大可能度' },
        { id: 4, description: '验证结果', details: '确保计算的正确性' }
      ],
      solution: '顶点度问题已分析，需要根据具体参数计算最大度'
    };
  }

  solveGraphAdjacencyListProblem(problem) {
    const text = problem.originalText;
    
    // 提取顶点数
    const vertexMatch = text.match(/(\d+)个顶点|n个顶点/i);
    
    if (vertexMatch) {
      const hasN = text.includes('n个') || text.includes('N个');
      const vertexCount = hasN ? 'n' : vertexMatch[1];
      
      // 计算无向图邻接表的最大边结点数
      // 无向图中，每条边在邻接表中存储两次，所以最大边数是 n*(n-1)/2，边结点数是 2 * n*(n-1)/2 = n*(n-1)
      const maxEdgeNodes = hasN ? 'n(n-1)' : (parseInt(vertexCount) * (parseInt(vertexCount) - 1)).toString();
      
      return {
        steps: [
          { id: 1, description: '分析无向图邻接表特性', details: '无向图的每条边在邻接表中会被存储两次，每个顶点的邻接表中存储与它相连的顶点' },
          { id: 2, description: '计算最大边数', details: `n个顶点的无向图最多有n(n-1)/2条边` },
          { id: 3, description: '计算边结点数', details: `每条边在邻接表中存储两次，因此最多有${hasN ? 'n(n-1)' : maxEdgeNodes}个边结点` },
          { id: 4, description: '验证结果', details: `当图是完全无向图时，边数达到最大值，邻接表中的边结点数也达到最大值` }
        ],
        solution: maxEdgeNodes,
        parameters: {
          type: 'adjacencyList',
          vertexCount: vertexCount,
          maxEdgeNodes: maxEdgeNodes
        }
      };
    }
    
    return {
      steps: [
        { id: 1, description: '识别邻接表问题', details: problem.originalText },
        { id: 2, description: '分析邻接表特性', details: '邻接表是图的一种存储方式，每个顶点对应一个链表，存储与它相连的顶点' },
        { id: 3, description: '计算边结点数', details: '根据顶点数和图的类型计算最大边结点数' },
        { id: 4, description: '验证结果', details: '确保计算的正确性' }
      ],
      solution: '邻接表问题已分析，需要根据具体参数计算边结点数'
    };
  }

  solveGraphDFSProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析深度优先搜索问题', details: 'DFS是一种用于遍历或搜索树或图的算法，它尽可能深地探索图的分支' },
        { id: 2, description: '算法设计', details: '使用栈或递归实现，访问顶点后标记为已访问，然后递归访问所有未访问的相邻顶点' },
        { id: 3, description: '实现步骤', details: '1. 选择起始顶点；2. 标记为已访问；3. 递归访问所有未访问的相邻顶点；4. 重复直到所有顶点都被访问' },
        { id: 4, description: '复杂度分析', details: '时间复杂度：O(V+E)，空间复杂度：O(V)' }
      ],
      solution: '已完成深度优先搜索分析',
      parameters: {
        type: 'dfs',
        graph: {
          vertices: ['A', 'B', 'C', 'D', 'E', 'F'],
          edges: [
            ['A', 'B'],
            ['A', 'C'],
            ['B', 'D'],
            ['B', 'E'],
            ['C', 'F']
          ]
        },
        start: 'A'
      }
    };
  }

  solveGraphBFSProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析广度优先搜索问题', details: 'BFS是一种用于遍历或搜索树或图的算法，它从起始顶点开始，先访问所有相邻顶点，然后再访问更远的顶点' },
        { id: 2, description: '算法设计', details: '使用队列实现，访问顶点后标记为已访问，然后将所有未访问的相邻顶点加入队列' },
        { id: 3, description: '实现步骤', details: '1. 选择起始顶点并加入队列；2. 标记为已访问；3. 出队一个顶点，访问所有未访问的相邻顶点并加入队列；4. 重复直到队列为空' },
        { id: 4, description: '复杂度分析', details: '时间复杂度：O(V+E)，空间复杂度：O(V)' }
      ],
      solution: '已完成广度优先搜索分析',
      parameters: {
        type: 'bfs',
        graph: {
          vertices: ['A', 'B', 'C', 'D', 'E', 'F'],
          edges: [
            ['A', 'B'],
            ['A', 'C'],
            ['B', 'D'],
            ['B', 'E'],
            ['C', 'F']
          ]
        },
        start: 'A'
      }
    };
  }

  solveShortestPathProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析最短路径问题', details: '最短路径问题是寻找图中两个顶点之间的最短路径' },
        { id: 2, description: '算法设计', details: 'Dijkstra算法：用于有权图，找到从起始顶点到所有其他顶点的最短路径；Floyd算法：用于找到所有顶点对之间的最短路径' },
        { id: 3, description: '实现步骤', details: 'Dijkstra：1. 初始化距离数组；2. 选择距离最小的未访问顶点；3. 更新相邻顶点的距离；4. 重复直到所有顶点都被访问' },
        { id: 4, description: '复杂度分析', details: 'Dijkstra：O(V²)或O(E log V)（使用优先队列）；Floyd：O(V³)' }
      ],
      solution: '已完成最短路径分析',
      parameters: {
        type: 'shortestPath',
        algorithm: 'dijkstra',
        graph: {
          vertices: ['A', 'B', 'C', 'D', 'E'],
          edges: [
            ['A', 'B', 4],
            ['A', 'C', 2],
            ['B', 'E', 3],
            ['C', 'B', 1],
            ['C', 'D', 4],
            ['D', 'E', 2]
          ]
        },
        start: 'A'
      }
    };
  }

  solveMinimumSpanningTreeProblem(problem) {
    return {
      steps: [
        { id: 1, description: '分析最小生成树问题', details: '最小生成树是包含图中所有顶点的树，且边的权重之和最小' },
        { id: 2, description: '算法设计', details: 'Prim算法：从一个顶点开始，逐步添加边；Kruskal算法：按权重排序边，逐步添加不形成环的边' },
        { id: 3, description: '实现步骤', details: 'Prim：1. 选择起始顶点；2. 选择连接已访问和未访问顶点的最小权重边；3. 重复直到所有顶点都被访问' },
        { id: 4, description: '复杂度分析', details: 'Prim：O(V²)或O(E log V)（使用优先队列）；Kruskal：O(E log E)' }
      ],
      solution: '已完成最小生成树分析',
      parameters: {
        type: 'minimumSpanningTree',
        algorithm: 'prim',
        graph: {
          vertices: ['A', 'B', 'C', 'D', 'E'],
          edges: [
            ['A', 'B', 2],
            ['A', 'C', 3],
            ['B', 'C', 1],
            ['B', 'D', 1],
            ['B', 'E', 4],
            ['C', 'E', 2],
            ['D', 'E', 3]
          ]
        }
      }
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

  setAnimationData(data, type, algorithm = 'bubble') {
    this.animationState.data = data;
    this.animationState.type = type;
    this.animationState.algorithm = algorithm;
    this.animationState.currentStep = 0;
    
    if (type === 'sorting') {
      // 排序动画总步骤数包括初始状态
      this.animationState.totalSteps = this.generateSortingSteps(data, algorithm).length + 1;
    } else if (type === 'binary') {
      this.animationState.totalSteps = this.generateBinarySteps(data).length;
    } else if (type === 'tree') {
      this.animationState.totalSteps = this.generateTreeSteps(data).length;
    } else if (type === 'linkedList') {
      // 链表动画步骤数
      this.animationState.totalSteps = this.generateLinkedListSteps(data).length + 1;
    } else if (type === 'stack') {
      // 栈动画步骤数
      this.animationState.totalSteps = this.generateStackSteps(data).length + 1;
    } else if (type === 'circularQueue') {
      // 循环队列可视化只有一个步骤
      this.animationState.totalSteps = 1;
    } else if (type === 'graph') {
      // 图动画步骤数
      this.animationState.totalSteps = this.generateGraphSteps(data).length + 1;
    } else if (type === 'search') {
      // 查找动画步骤数
      this.animationState.totalSteps = this.generateSearchSteps(data).length + 1;
    } else if (type === 'hash') {
      // 哈希表动画步骤数
      this.animationState.totalSteps = this.generateHashSteps(data).length + 1;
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
    } else if (type === 'linkedList') {
      this.renderLinkedListAnimation(data, step);
    } else if (type === 'stack') {
      this.renderStackAnimation(data, step);
    } else if (type === 'circularQueue') {
      this.renderCircularQueueAnimation(data, step);
    } else if (type === 'graph') {
      this.renderGraphAnimation(data, step);
    } else if (type === 'search') {
      this.renderSearchAnimation(data, step);
    } else if (type === 'hash') {
      this.renderHashAnimation(data, step);
    } else {
      // 默认可视化
    }
  }

  // 生成排序步骤
  generateSortingSteps(arr, algorithm = 'bubble') {
    const steps = [];
    
    switch (algorithm) {
      case 'selection':
        this.generateSelectionSortSteps(arr, steps);
        break;
      case 'insertion':
        this.generateInsertionSortSteps(arr, steps);
        break;
      case 'quick':
        this.generateQuickSortSteps(arr, steps);
        break;
      case 'merge':
        this.generateMergeSortSteps(arr, steps);
        break;
      case 'heap':
        this.generateHeapSortSteps(arr, steps);
        break;
      default:
        this.generateBubbleSortSteps(arr, steps);
    }
    
    // 确保至少有一个步骤（即使数组已经排序）
    if (steps.length === 0) {
      steps.push([...arr]);
    }
    
    return steps;
  }

  // 生成冒泡排序步骤
  generateBubbleSortSteps(arr, steps) {
    const copy = [...arr];
    
    for (let i = 0; i < copy.length - 1; i++) {
      for (let j = 0; j < copy.length - i - 1; j++) {
        if (copy[j] > copy[j + 1]) {
          [copy[j], copy[j + 1]] = [copy[j + 1], copy[j]];
          steps.push([...copy]);
        }
      }
    }
  }

  // 生成选择排序步骤
  generateSelectionSortSteps(arr, steps) {
    const copy = [...arr];
    
    for (let i = 0; i < copy.length - 1; i++) {
      let minIndex = i;
      for (let j = i + 1; j < copy.length; j++) {
        if (copy[j] < copy[minIndex]) {
          minIndex = j;
        }
      }
      if (minIndex !== i) {
        [copy[i], copy[minIndex]] = [copy[minIndex], copy[i]];
        steps.push([...copy]);
      }
    }
  }

  // 生成插入排序步骤
  generateInsertionSortSteps(arr, steps) {
    const copy = [...arr];
    
    for (let i = 1; i < copy.length; i++) {
      const key = copy[i];
      let j = i - 1;
      while (j >= 0 && copy[j] > key) {
        copy[j + 1] = copy[j];
        j--;
      }
      copy[j + 1] = key;
      steps.push([...copy]);
    }
  }

  // 生成快速排序步骤
  generateQuickSortSteps(arr, steps) {
    function quickSort(arr, low, high) {
      if (low < high) {
        const pivotIndex = partition(arr, low, high);
        quickSort(arr, low, pivotIndex - 1);
        quickSort(arr, pivotIndex + 1, high);
      }
    }
    
    function partition(arr, low, high) {
      const pivot = arr[high];
      let i = low - 1;
      for (let j = low; j < high; j++) {
        if (arr[j] < pivot) {
          i++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
      }
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      steps.push([...arr]);
      return i + 1;
    }
    
    const copy = [...arr];
    quickSort(copy, 0, copy.length - 1);
  }

  // 生成归并排序步骤
  generateMergeSortSteps(arr, steps) {
    function mergeSort(arr) {
      if (arr.length <= 1) return arr;
      
      const mid = Math.floor(arr.length / 2);
      const left = mergeSort(arr.slice(0, mid));
      const right = mergeSort(arr.slice(mid));
      const merged = merge(left, right);
      steps.push([...merged]);
      return merged;
    }
    
    function merge(left, right) {
      const result = [];
      let i = 0, j = 0;
      while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) {
          result.push(left[i]);
          i++;
        } else {
          result.push(right[j]);
          j++;
        }
      }
      return result.concat(left.slice(i)).concat(right.slice(j));
    }
    
    mergeSort([...arr]);
  }

  // 生成堆排序步骤
  generateHeapSortSteps(arr, steps) {
    function heapify(arr, n, i) {
      let largest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      
      if (left < n && arr[left] > arr[largest]) {
        largest = left;
      }
      if (right < n && arr[right] > arr[largest]) {
        largest = right;
      }
      if (largest !== i) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        heapify(arr, n, largest);
      }
    }
    
    const copy = [...arr];
    const n = copy.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      heapify(copy, n, i);
    }
    steps.push([...copy]);
    
    for (let i = n - 1; i > 0; i--) {
      [copy[0], copy[i]] = [copy[i], copy[0]];
      steps.push([...copy]);
      heapify(copy, i, 0);
    }
  }

  // 生成链表操作步骤
  generateLinkedListSteps(params) {
    const steps = [];
    const { type, nodes, newNode } = params;
    
    switch (type) {
      case 'reverse':
        // 生成反转链表的步骤
        const reversed = [...nodes].reverse();
        steps.push(reversed);
        break;
      case 'headInsert':
        // 生成头插法的步骤
        const headInserted = [newNode, ...nodes];
        steps.push(headInserted);
        break;
      case 'tailInsert':
        // 生成尾插法的步骤
        const tailInserted = [...nodes, newNode];
        steps.push(tailInserted);
        break;
      case 'delete':
        // 生成删除操作的步骤
        const deleted = nodes.filter(node => node !== params.target);
        steps.push(deleted);
        break;
    }
    
    return steps;
  }

  // 生成栈操作步骤
  generateStackSteps(params) {
    const steps = [];
    const { type, operations, expression } = params;
    
    if (type === 'operation') {
      // 模拟栈操作
      const stack = [];
      operations.forEach(op => {
        if (op.startsWith('push')) {
          const value = parseInt(op.match(/push\((\d+)\)/)[1]);
          stack.push(value);
        } else if (op === 'pop()') {
          stack.pop();
        }
        steps.push([...stack]);
      });
    } else if (type === 'bracketMatching') {
      // 模拟括号匹配
      const stack = [];
      for (let i = 0; i < expression.length; i++) {
        const char = expression[i];
        if (char === '{' || char === '[' || char === '(') {
          stack.push(char);
        } else if (char === '}' || char === ']' || char === ')') {
          stack.pop();
        }
        steps.push([...stack]);
      }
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

    const algorithm = this.animationState.algorithm || 'bubble';
    const steps = this.generateSortingSteps(arr, algorithm);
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

    // 显示当前步骤和排序算法
    const algorithmName = this.getAlgorithmName(algorithm);
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`${algorithmName} - 步骤 ${stepIndex + 1} / ${steps.length + 1}`);
  }

  // 获取排序算法名称
  getAlgorithmName(algorithm) {
    const names = {
      bubble: '冒泡排序',
      selection: '选择排序',
      insertion: '插入排序',
      quick: '快速排序',
      merge: '归并排序',
      heap: '堆排序'
    };
    return names[algorithm] || '冒泡排序';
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
  renderTreeAnimation(treeData, stepIndex) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    // 检查是否是新的树结构参数格式
    if (treeData.type) {
      switch (treeData.type) {
        case 'traversal':
          this.renderTreeTraversalAnimation(svg, treeData, stepIndex);
          break;
        case 'heap':
          this.renderHeapAnimation(svg, treeData, stepIndex);
          break;
        case 'bst':
          this.renderBSTAnimation(svg, treeData, stepIndex);
          break;
        default:
          // 默认可视化
          const tree = treeData.tree || this.generateSampleTree();
          const steps = this.generateTreeSteps(tree);
          const currentStep = steps[stepIndex] || [];
          this.renderTreeWithHighlight(svg, tree, this.width / 2, 100, this.width / 4, currentStep);
          svg.append('text')
            .attr('x', this.width / 2)
            .attr('y', 50)
            .attr('text-anchor', 'middle')
            .attr('fill', '#333')
            .attr('font-size', '16px')
            .text(`步骤 ${stepIndex + 1} / ${steps.length}`);
      }
    } else {
      // 旧的树结构格式
      const tree = treeData;
      const steps = this.generateTreeSteps(tree);
      const currentStep = steps[stepIndex] || [];
      this.renderTreeWithHighlight(svg, tree, this.width / 2, 100, this.width / 4, currentStep);
      svg.append('text')
        .attr('x', this.width / 2)
        .attr('y', 50)
        .attr('text-anchor', 'middle')
        .attr('fill', '#333')
        .attr('font-size', '16px')
        .text(`步骤 ${stepIndex + 1} / ${steps.length}`);
    }
  }

  // 渲染二叉树遍历动画
  renderTreeTraversalAnimation(svg, params, stepIndex) {
    const { tree, traversalType } = params;
    const steps = this.generateTreeTraversalSteps(tree, traversalType);
    const currentStep = stepIndex === 0 ? [] : steps[stepIndex - 1] || [];

    // 绘制树结构
    this.renderTreeWithHighlight(svg, tree, this.width / 2, 100, this.width / 4, currentStep);

    // 显示遍历顺序
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`${this.getTraversalTypeName(traversalType)}遍历 - 步骤 ${stepIndex + 1} / ${steps.length + 1}`);

    // 显示当前遍历路径
    if (currentStep.length > 0) {
      svg.append('text')
        .attr('x', this.width / 2)
        .attr('y', this.height - 30)
        .attr('text-anchor', 'middle')
        .attr('fill', '#666')
        .attr('font-size', '14px')
        .text(`遍历路径: ${currentStep.join(' → ')}`);
    }
  }

  // 渲染堆动画
  renderHeapAnimation(svg, params, stepIndex) {
    const { heapType, elements } = params;
    const steps = this.generateHeapSteps(elements, heapType);
    const currentElements = stepIndex === 0 ? elements : steps[stepIndex - 1] || elements;

    // 绘制堆结构
    this.renderHeap(svg, currentElements, heapType, this.width / 2, 100, this.width / 4);

    // 显示堆类型
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`${heapType === 'max' ? '最大' : '最小'}堆 - 步骤 ${stepIndex + 1} / ${steps.length + 1}`);
  }

  // 渲染 BST 动画
  renderBSTAnimation(svg, params, stepIndex) {
    const { tree, operation, value } = params;
    const steps = this.generateBSTSteps(tree, operation, value);
    const currentTree = stepIndex === 0 ? tree : steps[stepIndex - 1] || tree;

    // 绘制 BST 结构
    this.renderTree(svg, currentTree, this.width / 2, 100, this.width / 4);

    // 显示操作类型
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`BST ${this.getBSTOperationName(operation)} - 步骤 ${stepIndex + 1} / ${steps.length + 1}`);

    // 显示操作值
    if (value !== undefined) {
      svg.append('text')
        .attr('x', this.width / 2)
        .attr('y', this.height - 30)
        .attr('text-anchor', 'middle')
        .attr('fill', '#666')
        .attr('font-size', '14px')
        .text(`操作值: ${value}`);
    }
  }

  // 获取遍历类型名称
  getTraversalTypeName(type) {
    const names = {
      preorder: '前序',
      inorder: '中序',
      postorder: '后序',
      levelorder: '层次'
    };
    return names[type] || '前序';
  }

  // 获取 BST 操作名称
  getBSTOperationName(operation) {
    const names = {
      insert: '插入',
      delete: '删除',
      search: '查找'
    };
    return names[operation] || '操作';
  }

  // 生成树遍历步骤
  generateTreeTraversalSteps(tree, traversalType) {
    const steps = [];
    const visited = [];

    switch (traversalType) {
      case 'preorder':
        this.preorderTraversal(tree, visited, steps);
        break;
      case 'inorder':
        this.inorderTraversal(tree, visited, steps);
        break;
      case 'postorder':
        this.postorderTraversal(tree, visited, steps);
        break;
      case 'levelorder':
        this.levelorderTraversal(tree, visited, steps);
        break;
    }

    return steps;
  }

  // 前序遍历
  preorderTraversal(node, visited, steps) {
    if (!node) return;
    visited.push(node.value);
    steps.push([...visited]);
    this.preorderTraversal(node.left, visited, steps);
    this.preorderTraversal(node.right, visited, steps);
  }

  // 中序遍历
  inorderTraversal(node, visited, steps) {
    if (!node) return;
    this.inorderTraversal(node.left, visited, steps);
    visited.push(node.value);
    steps.push([...visited]);
    this.inorderTraversal(node.right, visited, steps);
  }

  // 后序遍历
  postorderTraversal(node, visited, steps) {
    if (!node) return;
    this.postorderTraversal(node.left, visited, steps);
    this.postorderTraversal(node.right, visited, steps);
    visited.push(node.value);
    steps.push([...visited]);
  }

  // 层次遍历
  levelorderTraversal(node, visited, steps) {
    if (!node) return;
    const queue = [node];
    while (queue.length > 0) {
      const current = queue.shift();
      visited.push(current.value);
      steps.push([...visited]);
      if (current.left) queue.push(current.left);
      if (current.right) queue.push(current.right);
    }
  }

  // 生成堆步骤
  generateHeapSteps(elements, heapType) {
    const steps = [];
    const copy = [...elements];
    
    // 模拟建堆过程
    this.buildHeap(copy, heapType, steps);
    
    return steps;
  }

  // 建堆
  buildHeap(arr, heapType, steps) {
    const n = arr.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      this.heapify(arr, n, i, heapType);
      steps.push([...arr]);
    }
  }

  // 堆调整
  heapify(arr, n, i, heapType) {
    let largestOrSmallest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (heapType === 'max') {
      if (left < n && arr[left] > arr[largestOrSmallest]) {
        largestOrSmallest = left;
      }
      if (right < n && arr[right] > arr[largestOrSmallest]) {
        largestOrSmallest = right;
      }
    } else {
      if (left < n && arr[left] < arr[largestOrSmallest]) {
        largestOrSmallest = left;
      }
      if (right < n && arr[right] < arr[largestOrSmallest]) {
        largestOrSmallest = right;
      }
    }

    if (largestOrSmallest !== i) {
      [arr[i], arr[largestOrSmallest]] = [arr[largestOrSmallest], arr[i]];
      this.heapify(arr, n, largestOrSmallest, heapType);
    }
  }

  // 渲染堆
  renderHeap(svg, elements, heapType, x, y, dx) {
    const n = elements.length;
    const levelHeight = 80;

    // 递归绘制堆节点
    function renderHeapNode(index, x, y, dx) {
      if (index >= n) return;

      // 绘制节点
      svg.append('circle')
        .attr('cx', x)
        .attr('cy', y)
        .attr('r', 25)
        .attr('fill', heapType === 'max' ? '#FF5722' : '#2196F3')
        .attr('stroke', heapType === 'max' ? '#E64A19' : '#1976D2')
        .attr('stroke-width', 2);

      // 绘制节点值
      svg.append('text')
        .attr('x', x)
        .attr('y', y)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', 'white')
        .attr('font-weight', 'bold')
        .text(elements[index]);

      // 绘制左子节点
      const leftIndex = 2 * index + 1;
      if (leftIndex < n) {
        svg.append('line')
          .attr('x1', x)
          .attr('y1', y + 25)
          .attr('x2', x - dx)
          .attr('y2', y + levelHeight - 25)
          .attr('stroke', '#999')
          .attr('stroke-width', 2);
        renderHeapNode(leftIndex, x - dx, y + levelHeight, dx / 2);
      }

      // 绘制右子节点
      const rightIndex = 2 * index + 2;
      if (rightIndex < n) {
        svg.append('line')
          .attr('x1', x)
          .attr('y1', y + 25)
          .attr('x2', x + dx)
          .attr('y2', y + levelHeight - 25)
          .attr('stroke', '#999')
          .attr('stroke-width', 2);
        renderHeapNode(rightIndex, x + dx, y + levelHeight, dx / 2);
      }
    }

    renderHeapNode(0, x, y, dx);
  }

  // 生成 BST 步骤
  generateBSTSteps(tree, operation, value) {
    const steps = [];

    switch (operation) {
      case 'insert':
        const newTree = this.insertBST([...tree], value);
        steps.push(newTree);
        break;
      case 'delete':
        const deletedTree = this.deleteBST([...tree], value);
        steps.push(deletedTree);
        break;
      case 'search':
        // 搜索操作不需要修改树结构，只需要显示搜索路径
        break;
    }

    return steps;
  }

  // BST 插入
  insertBST(tree, value) {
    // 简化实现，实际应该递归插入
    return tree;
  }

  // BST 删除
  deleteBST(tree, value) {
    // 简化实现，实际应该递归删除
    return tree;
  }

  // 渲染循环队列动画
  renderCircularQueueAnimation(params, stepIndex) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const { arrayLength, front, rear, length } = params;
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    const radius = 200;

    // 绘制环形数组
    for (let i = 0; i < arrayLength; i++) {
      const angle = (i / arrayLength) * 2 * Math.PI - Math.PI / 2;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      
      // 计算该位置是否在队列中
      const inQueue = (i >= front && i < rear) || (rear < front && (i >= front || i < rear));
      
      // 绘制单元格
      svg.append('circle')
        .attr('cx', x)
        .attr('cy', y)
        .attr('r', 25)
        .attr('fill', inQueue ? '#4CAF50' : '#E0E0E0')
        .attr('stroke', '#999')
        .attr('stroke-width', 2);
      
      // 绘制索引
      svg.append('text')
        .attr('x', x)
        .attr('y', y - 10)
        .attr('text-anchor', 'middle')
        .attr('fill', '#333')
        .attr('font-size', '12px')
        .text(i);
      
      // 绘制元素（如果在队列中）
      if (inQueue) {
        svg.append('text')
          .attr('x', x)
          .attr('y', y + 10)
          .attr('text-anchor', 'middle')
          .attr('fill', 'white')
          .attr('font-size', '14px')
          .attr('font-weight', 'bold')
          .text('●');
      }
    }
    
    // 标记 front 位置
    const frontAngle = (front / arrayLength) * 2 * Math.PI - Math.PI / 2;
    const frontX = centerX + radius * Math.cos(frontAngle);
    const frontY = centerY + radius * Math.sin(frontAngle);
    svg.append('circle')
      .attr('cx', frontX)
      .attr('cy', frontY)
      .attr('r', 35)
      .attr('fill', 'none')
      .attr('stroke', '#2196F3')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '5,5');
    svg.append('text')
      .attr('x', frontX)
      .attr('y', frontY - 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#2196F3')
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text('front');
    
    // 标记 rear 位置
    const rearAngle = (rear / arrayLength) * 2 * Math.PI - Math.PI / 2;
    const rearX = centerX + radius * Math.cos(rearAngle);
    const rearY = centerY + radius * Math.sin(rearAngle);
    svg.append('circle')
      .attr('cx', rearX)
      .attr('cy', rearY)
      .attr('r', 35)
      .attr('fill', 'none')
      .attr('stroke', '#FF5722')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '5,5');
    svg.append('text')
      .attr('x', rearX)
      .attr('y', rearY - 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#FF5722')
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text('rear');
    
    // 显示队列信息
    svg.append('text')
      .attr('x', centerX)
      .attr('y', centerY - 10)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '18px')
      .attr('font-weight', 'bold')
      .text(`队列长度: ${length}`);
    
    svg.append('text')
      .attr('x', centerX)
      .attr('y', centerY + 20)
      .attr('text-anchor', 'middle')
      .attr('fill', '#666')
      .attr('font-size', '14px')
      .text(`数组长度: ${arrayLength}`);
  }

  // 渲染链表动画
  renderLinkedListAnimation(params, stepIndex) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const { type, nodes } = params;
    const steps = this.generateLinkedListSteps(params);
    const currentNodes = stepIndex === 0 ? nodes : steps[stepIndex - 1] || nodes;

    const x = 50;
    const y = this.height / 2;
    const nodeWidth = 60;
    const nodeHeight = 40;
    const spacing = 20;

    // 绘制链表节点
    currentNodes.forEach((node, index) => {
      const nodeX = x + index * (nodeWidth + spacing);
      
      // 绘制节点
      svg.append('rect')
        .attr('x', nodeX)
        .attr('y', y - nodeHeight / 2)
        .attr('width', nodeWidth)
        .attr('height', nodeHeight)
        .attr('fill', '#4CAF50')
        .attr('stroke', '#388E3C')
        .attr('stroke-width', 2)
        .attr('rx', 5)
        .attr('ry', 5);
      
      // 绘制节点值
      svg.append('text')
        .attr('x', nodeX + nodeWidth / 2)
        .attr('y', y)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', 'white')
        .attr('font-weight', 'bold')
        .text(node);
      
      // 绘制指针
      if (index < currentNodes.length - 1) {
        const arrowX = nodeX + nodeWidth;
        const arrowY = y;
        const arrowEndX = arrowX + spacing;
        
        svg.append('line')
          .attr('x1', arrowX)
          .attr('y1', arrowY)
          .attr('x2', arrowEndX)
          .attr('y2', arrowY)
          .attr('stroke', '#999')
          .attr('stroke-width', 2);
        
        svg.append('path')
          .attr('d', `M ${arrowEndX} ${arrowY} L ${arrowEndX - 5} ${arrowY - 5} L ${arrowEndX - 5} ${arrowY + 5} Z`)
          .attr('fill', '#999');
      }
    });
    
    // 绘制链表类型
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text(this.getLinkedListTypeName(type));
    
    // 显示当前步骤
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', this.height - 30)
      .attr('text-anchor', 'middle')
      .attr('fill', '#666')
      .attr('font-size', '14px')
      .text(`步骤 ${stepIndex + 1} / ${steps.length + 1}`);
  }

  // 获取链表操作类型名称
  getLinkedListTypeName(type) {
    const names = {
      reverse: '反转链表',
      headInsert: '头插法',
      tailInsert: '尾插法',
      delete: '删除节点'
    };
    return names[type] || '链表操作';
  }

  // 渲染栈动画
  renderStackAnimation(params, stepIndex) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const { type, operations, expression } = params;
    const steps = this.generateStackSteps(params);
    const currentStack = stepIndex === 0 ? [] : steps[stepIndex - 1] || [];

    const x = this.width / 2;
    const y = 100;
    const stackWidth = 100;
    const stackHeight = 30;
    const spacing = 5;

    // 绘制栈底
    svg.append('rect')
      .attr('x', x - stackWidth / 2)
      .attr('y', y + currentStack.length * (stackHeight + spacing))
      .attr('width', stackWidth)
      .attr('height', 10)
      .attr('fill', '#999')
      .attr('stroke', '#666')
      .attr('stroke-width', 2);
    
    // 绘制栈元素
    currentStack.forEach((item, index) => {
      const itemY = y + (currentStack.length - index - 1) * (stackHeight + spacing);
      
      svg.append('rect')
        .attr('x', x - stackWidth / 2)
        .attr('y', itemY)
        .attr('width', stackWidth)
        .attr('height', stackHeight)
        .attr('fill', '#2196F3')
        .attr('stroke', '#1976D2')
        .attr('stroke-width', 2);
      
      svg.append('text')
        .attr('x', x)
        .attr('y', itemY + stackHeight / 2 + 5)
        .attr('text-anchor', 'middle')
        .attr('fill', 'white')
        .attr('font-weight', 'bold')
        .text(item);
    });
    
    // 绘制栈类型
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text(this.getStackTypeName(type));
    
    // 显示当前步骤
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', this.height - 30)
      .attr('text-anchor', 'middle')
      .attr('fill', '#666')
      .attr('font-size', '14px')
      .text(`步骤 ${stepIndex + 1} / ${steps.length + 1}`);
  }

  // 获取栈操作类型名称
  getStackTypeName(type) {
    const names = {
      operation: '栈操作模拟',
      bracketMatching: '括号匹配'
    };
    return names[type] || '栈操作';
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

  // 生成图操作步骤
  generateGraphSteps(graphData) {
    const steps = [];
    const { type, graph, start } = graphData;

    switch (type) {
      case 'dfs':
        steps.push(...this.generateGraphDFSSteps(graph, start));
        break;
      case 'bfs':
        steps.push(...this.generateGraphBFSSteps(graph, start));
        break;
      case 'shortestPath':
        steps.push(...this.generateShortestPathSteps(graph, start, graphData.algorithm));
        break;
      case 'minimumSpanningTree':
        steps.push(...this.generateMinimumSpanningTreeSteps(graph, graphData.algorithm));
        break;
    }

    return steps;
  }

  // 生成图 DFS 步骤
  generateGraphDFSSteps(graph, start) {
    const steps = [];
    const visited = new Set();
    const stack = [start];

    while (stack.length > 0) {
      const node = stack.pop();
      if (!visited.has(node)) {
        visited.add(node);
        steps.push({
          visited: [...visited],
          stack: [...stack],
          current: node
        });

        // 添加邻接节点（逆序以保持顺序）
        const neighbors = graph.edges
          .filter(edge => edge[0] === node)
          .map(edge => edge[1])
          .reverse();
        stack.push(...neighbors);
      }
    }

    return steps;
  }

  // 生成图 BFS 步骤
  generateGraphBFSSteps(graph, start) {
    const steps = [];
    const visited = new Set();
    const queue = [start];

    while (queue.length > 0) {
      const node = queue.shift();
      if (!visited.has(node)) {
        visited.add(node);
        steps.push({
          visited: [...visited],
          queue: [...queue],
          current: node
        });

        // 添加邻接节点
        const neighbors = graph.edges
          .filter(edge => edge[0] === node)
          .map(edge => edge[1]);
        queue.push(...neighbors);
      }
    }

    return steps;
  }

  // 生成最短路径步骤
  generateShortestPathSteps(graph, start, algorithm) {
    const steps = [];
    const distances = {};
    const predecessors = {};
    const visited = new Set();

    // 初始化距离
    graph.vertices.forEach(vertex => {
      distances[vertex] = Infinity;
    });
    distances[start] = 0;

    if (algorithm === 'dijkstra') {
      // Dijkstra 算法
      while (visited.size < graph.vertices.length) {
        // 选择距离最小的未访问节点
        let minDistance = Infinity;
        let current = null;
        graph.vertices.forEach(vertex => {
          if (!visited.has(vertex) && distances[vertex] < minDistance) {
            minDistance = distances[vertex];
            current = vertex;
          }
        });

        if (current === null) break;

        visited.add(current);
        steps.push({
          distances: { ...distances },
          visited: [...visited],
          current: current
        });

        // 更新邻接节点距离
        graph.edges.forEach(edge => {
          if (edge[0] === current) {
            const neighbor = edge[1];
            const weight = edge[2];
            const newDistance = distances[current] + weight;
            if (newDistance < distances[neighbor]) {
              distances[neighbor] = newDistance;
              predecessors[neighbor] = current;
            }
          }
        });
      }
    }

    return steps;
  }

  // 生成最小生成树步骤
  generateMinimumSpanningTreeSteps(graph, algorithm) {
    const steps = [];
    const selectedEdges = [];
    const visited = new Set();

    if (algorithm === 'prim') {
      // Prim 算法
      visited.add(graph.vertices[0]);
      while (visited.size < graph.vertices.length) {
        let minEdge = null;
        let minWeight = Infinity;

        // 查找连接已访问和未访问节点的最小边
        graph.edges.forEach(edge => {
          const [u, v, weight] = edge;
          if ((visited.has(u) && !visited.has(v)) || (visited.has(v) && !visited.has(u))) {
            if (weight < minWeight) {
              minWeight = weight;
              minEdge = edge;
            }
          }
        });

        if (minEdge === null) break;

        selectedEdges.push(minEdge);
        visited.add(minEdge[0]);
        visited.add(minEdge[1]);
        steps.push({
          selectedEdges: [...selectedEdges],
          visited: [...visited]
        });
      }
    }

    return steps;
  }

  // 渲染图动画
  renderGraphAnimation(graphData, stepIndex) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const { type, graph, start } = graphData;
    const steps = this.generateGraphSteps(graphData);
    const currentStep = stepIndex === 0 ? null : steps[stepIndex - 1];

    switch (type) {
      case 'dfs':
        this.renderGraphDFSAnimation(svg, graph, start, currentStep, stepIndex, steps.length);
        break;
      case 'bfs':
        this.renderGraphBFSAnimation(svg, graph, start, currentStep, stepIndex, steps.length);
        break;
      case 'shortestPath':
        this.renderShortestPathAnimation(svg, graph, start, currentStep, stepIndex, steps.length, graphData.algorithm);
        break;
      case 'minimumSpanningTree':
        this.renderMinimumSpanningTreeAnimation(svg, graph, currentStep, stepIndex, steps.length, graphData.algorithm);
        break;
    }
  }

  // 渲染图 DFS 动画
  renderGraphDFSAnimation(svg, graph, start, currentStep, stepIndex, totalSteps) {
    this.renderGraph(svg, graph, currentStep?.visited || new Set(), currentStep?.current);

    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`深度优先搜索 - 步骤 ${stepIndex + 1} / ${totalSteps + 1}`);

    if (currentStep) {
      svg.append('text')
        .attr('x', this.width / 2)
        .attr('y', this.height - 30)
        .attr('text-anchor', 'middle')
        .attr('fill', '#666')
        .attr('font-size', '14px')
        .text(`当前节点: ${currentStep.current}, 已访问: ${currentStep.visited.join(', ')}`);
    }
  }

  // 渲染图 BFS 动画
  renderGraphBFSAnimation(svg, graph, start, currentStep, stepIndex, totalSteps) {
    this.renderGraph(svg, graph, currentStep?.visited || new Set(), currentStep?.current);

    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`广度优先搜索 - 步骤 ${stepIndex + 1} / ${totalSteps + 1}`);

    if (currentStep) {
      svg.append('text')
        .attr('x', this.width / 2)
        .attr('y', this.height - 30)
        .attr('text-anchor', 'middle')
        .attr('fill', '#666')
        .attr('font-size', '14px')
        .text(`当前节点: ${currentStep.current}, 已访问: ${currentStep.visited.join(', ')}`);
    }
  }

  // 渲染最短路径动画
  renderShortestPathAnimation(svg, graph, start, currentStep, stepIndex, totalSteps, algorithm) {
    this.renderGraph(svg, graph, currentStep?.visited || new Set(), currentStep?.current);

    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`${algorithm === 'dijkstra' ? 'Dijkstra' : 'Floyd'} 最短路径 - 步骤 ${stepIndex + 1} / ${totalSteps + 1}`);

    if (currentStep) {
      const distanceText = Object.entries(currentStep.distances)
        .map(([node, distance]) => `${node}: ${distance === Infinity ? '∞' : distance}`)
        .join(', ');
      svg.append('text')
        .attr('x', this.width / 2)
        .attr('y', this.height - 30)
        .attr('text-anchor', 'middle')
        .attr('fill', '#666')
        .attr('font-size', '14px')
        .text(`距离: ${distanceText}`);
    }
  }

  // 渲染最小生成树动画
  renderMinimumSpanningTreeAnimation(svg, graph, currentStep, stepIndex, totalSteps, algorithm) {
    this.renderGraph(svg, graph, currentStep?.visited || new Set(), null, currentStep?.selectedEdges || []);

    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`${algorithm === 'prim' ? 'Prim' : 'Kruskal'} 最小生成树 - 步骤 ${stepIndex + 1} / ${totalSteps + 1}`);

    if (currentStep) {
      const edgeText = currentStep.selectedEdges
        .map(edge => `${edge[0]}-${edge[1]}(${edge[2]})`)
        .join(', ');
      svg.append('text')
        .attr('x', this.width / 2)
        .attr('y', this.height - 30)
        .attr('text-anchor', 'middle')
        .attr('fill', '#666')
        .attr('font-size', '14px')
        .text(`已选边: ${edgeText}`);
    }
  }

  // 渲染图结构
  renderGraph(svg, graph, visited, current, selectedEdges = []) {
    const width = this.width;
    const height = this.height;

    // 计算节点位置
    const nodePositions = {};
    const radius = Math.min(width, height) / 3;
    graph.vertices.forEach((vertex, index) => {
      const angle = (index / graph.vertices.length) * 2 * Math.PI - Math.PI / 2;
      nodePositions[vertex] = {
        x: width / 2 + radius * Math.cos(angle),
        y: height / 2 + radius * Math.sin(angle)
      };
    });

    // 绘制边
    graph.edges.forEach(edge => {
      const [u, v, weight] = edge;
      const posU = nodePositions[u];
      const posV = nodePositions[v];

      const isSelected = selectedEdges.some(selectedEdge => 
        (selectedEdge[0] === u && selectedEdge[1] === v) || 
        (selectedEdge[0] === v && selectedEdge[1] === u)
      );

      svg.append('line')
        .attr('x1', posU.x)
        .attr('y1', posU.y)
        .attr('x2', posV.x)
        .attr('y2', posV.y)
        .attr('stroke', isSelected ? '#4CAF50' : '#999')
        .attr('stroke-width', isSelected ? 3 : 2);

      // 绘制边权
      if (weight) {
        svg.append('text')
          .attr('x', (posU.x + posV.x) / 2)
          .attr('y', (posU.y + posV.y) / 2 - 5)
          .attr('text-anchor', 'middle')
          .attr('fill', '#666')
          .attr('font-size', '12px')
          .text(weight);
      }
    });

    // 绘制节点
    graph.vertices.forEach(vertex => {
      const pos = nodePositions[vertex];
      const isVisited = visited.has(vertex);
      const isCurrent = vertex === current;

      svg.append('circle')
        .attr('cx', pos.x)
        .attr('cy', pos.y)
        .attr('r', isCurrent ? 35 : 30)
        .attr('fill', isCurrent ? '#FFC107' : (isVisited ? '#4CAF50' : '#2196F3'))
        .attr('stroke', isCurrent ? '#F57C00' : (isVisited ? '#388E3C' : '#1976D2'))
        .attr('stroke-width', 2);

      svg.append('text')
        .attr('x', pos.x)
        .attr('y', pos.y)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', 'white')
        .attr('font-weight', 'bold')
        .text(vertex);
    });
  }

  // 生成查找步骤
  generateSearchSteps(data) {
    const steps = [];
    const { type, array, target } = data;

    if (type === 'binary') {
      // 二分查找步骤
      let left = 0;
      let right = array.length - 1;
      while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        steps.push({
          array,
          target,
          left,
          right,
          mid,
          comparison: array[mid] === target ? 'equal' : array[mid] < target ? 'less' : 'greater'
        });
        if (array[mid] === target) break;
        if (array[mid] < target) {
          left = mid + 1;
        } else {
          right = mid - 1;
        }
      }
    } else if (type === 'linear') {
      // 线性查找步骤
      for (let i = 0; i < array.length; i++) {
        steps.push({
          array,
          target,
          index: i,
          found: array[i] === target
        });
        if (array[i] === target) break;
      }
    }

    return steps;
  }

  // 渲染查找动画
  renderSearchAnimation(data, stepIndex) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const steps = this.generateSearchSteps(data);
    const currentStep = stepIndex === 0 ? null : steps[stepIndex - 1];

    const { type, array, target } = data;
    const barWidth = this.width / array.length - 2;
    const maxValue = Math.max(...array);
    const x = 50;
    const y = 100;
    const height = 300;

    // 绘制数组
    array.forEach((value, index) => {
      const barHeight = (value / maxValue) * height;
      const isCurrent = currentStep && (type === 'binary' ? index === currentStep.mid : index === currentStep.index);
      const isFound = currentStep && currentStep.found && index === currentStep.index;

      svg.append('rect')
        .attr('x', x + index * (barWidth + 2))
        .attr('y', y + height - barHeight)
        .attr('width', barWidth)
        .attr('height', barHeight)
        .attr('fill', isFound ? '#4CAF50' : isCurrent ? '#FFC107' : '#2196F3')
        .attr('stroke', isFound ? '#388E3C' : isCurrent ? '#F57C00' : '#1976D2')
        .attr('stroke-width', 2);

      svg.append('text')
        .attr('x', x + index * (barWidth + 2) + barWidth / 2)
        .attr('y', y + height + 20)
        .attr('text-anchor', 'middle')
        .attr('fill', '#333')
        .attr('font-size', '12px')
        .text(value);
    });

    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`${type === 'binary' ? '二分' : '线性'}查找 - 目标: ${target} - 步骤 ${stepIndex + 1} / ${steps.length + 1}`);

    if (currentStep) {
      if (type === 'binary') {
        svg.append('text')
          .attr('x', this.width / 2)
          .attr('y', y + height + 60)
          .attr('text-anchor', 'middle')
          .attr('fill', '#666')
          .attr('font-size', '14px')
          .text(`左边界: ${currentStep.left}, 右边界: ${currentStep.right}, 中间: ${currentStep.mid}`);
      } else {
        svg.append('text')
          .attr('x', this.width / 2)
          .attr('y', y + height + 60)
          .attr('text-anchor', 'middle')
          .attr('fill', '#666')
          .attr('font-size', '14px')
          .text(`当前索引: ${currentStep.index}, 找到: ${currentStep.found ? '是' : '否'}`);
      }
    }
  }

  // 生成哈希表步骤
  generateHashSteps(data) {
    const steps = [];
    const { type, size, keys, collisionStrategy } = data;
    const table = new Array(size).fill(null);

    keys.forEach(key => {
      let index = key % size;
      let stepsTaken = 0;

      // 处理冲突
      while (table[index] !== null && stepsTaken < size) {
        if (collisionStrategy === 'linear') {
          index = (index + 1) % size;
        } else if (collisionStrategy === 'quadratic') {
          stepsTaken++;
          index = (key % size + stepsTaken * stepsTaken) % size;
        }
      }

      if (table[index] === null) {
        table[index] = key;
        steps.push({
          table: [...table],
          key,
          index,
          collision: stepsTaken > 0
        });
      }
    });

    return steps;
  }

  // 渲染哈希表动画
  renderHashAnimation(data, stepIndex) {
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height);

    const steps = this.generateHashSteps(data);
    const currentStep = stepIndex === 0 ? null : steps[stepIndex - 1];

    const { size, collisionStrategy } = data;
    const table = currentStep ? currentStep.table : new Array(size).fill(null);
    const cellWidth = this.width / size - 2;
    const x = 50;
    const y = 100;
    const cellHeight = 60;

    // 绘制哈希表
    table.forEach((value, index) => {
      const isCurrent = currentStep && index === currentStep.index;

      svg.append('rect')
        .attr('x', x + index * (cellWidth + 2))
        .attr('y', y)
        .attr('width', cellWidth)
        .attr('height', cellHeight)
        .attr('fill', isCurrent ? '#FFC107' : value !== null ? '#4CAF50' : '#E0E0E0')
        .attr('stroke', isCurrent ? '#F57C00' : value !== null ? '#388E3C' : '#999')
        .attr('stroke-width', 2);

      svg.append('text')
        .attr('x', x + index * (cellWidth + 2) + cellWidth / 2)
        .attr('y', y + 25)
        .attr('text-anchor', 'middle')
        .attr('fill', '#333')
        .attr('font-size', '12px')
        .text(`索引 ${index}`);

      svg.append('text')
        .attr('x', x + index * (cellWidth + 2) + cellWidth / 2)
        .attr('y', y + 50)
        .attr('text-anchor', 'middle')
        .attr('fill', value !== null ? 'white' : '#999')
        .attr('font-weight', 'bold')
        .text(value !== null ? value : '空');
    });

    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#333')
      .attr('font-size', '16px')
      .text(`哈希表 (${collisionStrategy === 'linear' ? '线性探测' : '二次探测'}) - 步骤 ${stepIndex + 1} / ${steps.length + 1}`);

    if (currentStep) {
      svg.append('text')
        .attr('x', this.width / 2)
        .attr('y', y + cellHeight + 40)
        .attr('text-anchor', 'middle')
        .attr('fill', '#666')
        .attr('font-size', '14px')
        .text(`插入键: ${currentStep.key}, 索引: ${currentStep.index}, 冲突: ${currentStep.collision ? '是' : '否'}`);
    }
  }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  new App();
});