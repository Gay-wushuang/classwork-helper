class ProblemParser {
  constructor() {
    this.keywords = {
      algorithm: ['算法', '排序', '搜索', '遍历'],
      dataStructure: ['数据结构', '数组', '链表', '树', '图'],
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

module.exports = ProblemParser;