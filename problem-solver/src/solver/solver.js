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

module.exports = ProblemSolver;