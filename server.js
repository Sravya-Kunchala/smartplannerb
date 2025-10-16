const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5001;

// In-memory storage for plans
let plans = [];
let planIdCounter = 1;

// Local task planning logic
function generateLocalTaskPlan(goal) {
  const goalLower = goal.toLowerCase();
  
  let tasks = [];
  let timeframe = "2 weeks";
  let totalDays = 14;
  let summary = "";
  let milestones = [];
  let recommendations = [];
  
  // Check for common keywords to generate relevant tasks
  if (goalLower.includes('project') || goalLower.includes('launch')) {
    summary = "A comprehensive plan to launch your project successfully with clear milestones and deliverables.";
    tasks = [
      { id: 1, title: 'Define project scope and objectives', description: 'Outline clear goals, deliverables, and success criteria', priority: 'High', estimatedHours: 4, category: 'Planning', dependencies: [] },
      { id: 2, title: 'Create project timeline and milestones', description: 'Break down the project into manageable phases', priority: 'High', estimatedHours: 3, category: 'Planning', dependencies: [1] },
      { id: 3, title: 'Identify resources and team members', description: 'Determine what resources and people you need', priority: 'Medium', estimatedHours: 2, category: 'Planning', dependencies: [1] },
      { id: 4, title: 'Set up project management tools', description: 'Configure tools for task tracking and collaboration', priority: 'Medium', estimatedHours: 2, category: 'Planning', dependencies: [2] },
      { id: 5, title: 'Design project architecture/structure', description: 'Create the foundation and structure', priority: 'High', estimatedHours: 6, category: 'Design', dependencies: [2, 3] },
      { id: 6, title: 'Begin core development/work', description: 'Start building the main components', priority: 'High', estimatedHours: 20, category: 'Development', dependencies: [4, 5] },
      { id: 7, title: 'Implement key features', description: 'Add essential functionality', priority: 'High', estimatedHours: 16, category: 'Development', dependencies: [6] },
      { id: 8, title: 'Testing and quality assurance', description: 'Test all features thoroughly', priority: 'High', estimatedHours: 8, category: 'Testing', dependencies: [7] },
      { id: 9, title: 'Create documentation', description: 'Write user guides and technical docs', priority: 'Medium', estimatedHours: 4, category: 'Planning', dependencies: [7] },
      { id: 10, title: 'Final review and launch preparation', description: 'Polish and prepare for launch', priority: 'High', estimatedHours: 6, category: 'Testing', dependencies: [8, 9] }
    ];
    milestones = [
      { name: 'Planning Complete', completionDay: 3 },
      { name: 'Design Finalized', completionDay: 5 },
      { name: 'Core Development Done', completionDay: 10 },
      { name: 'Testing Complete', completionDay: 12 },
      { name: 'Launch Ready', completionDay: 14 }
    ];
    recommendations = [
      'Start with a clear scope document to avoid scope creep',
      'Schedule daily standups to track progress',
      'Build an MVP first, then add features',
      'Test early and often to catch issues',
      'Keep stakeholders updated with weekly reports'
    ];
  } else if (goalLower.includes('meeting')) {
    summary = "A structured approach to planning and executing an effective meeting with clear outcomes.";
    totalDays = 7;
    tasks = [
      { id: 1, title: 'Define meeting objectives', description: 'Clearly state what you want to accomplish', priority: 'High', estimatedHours: 1, category: 'Planning', dependencies: [] },
      { id: 2, title: 'Create detailed agenda', description: 'List all topics and time allocations', priority: 'High', estimatedHours: 1, category: 'Planning', dependencies: [1] },
      { id: 3, title: 'Identify and invite participants', description: 'Select the right people and send invites', priority: 'High', estimatedHours: 1, category: 'Planning', dependencies: [1] },
      { id: 4, title: 'Prepare presentation materials', description: 'Create slides, documents, or demos', priority: 'Medium', estimatedHours: 3, category: 'Design', dependencies: [2] },
      { id: 5, title: 'Book meeting room and setup tech', description: 'Reserve space and test equipment', priority: 'Medium', estimatedHours: 1, category: 'Planning', dependencies: [3] },
      { id: 6, title: 'Send pre-read materials', description: 'Share relevant documents in advance', priority: 'Low', estimatedHours: 0.5, category: 'Planning', dependencies: [4] },
      { id: 7, title: 'Conduct the meeting', description: 'Run the meeting following your agenda', priority: 'High', estimatedHours: 2, category: 'Planning', dependencies: [5, 6] },
      { id: 8, title: 'Document and share meeting notes', description: 'Capture decisions and action items', priority: 'High', estimatedHours: 1, category: 'Planning', dependencies: [7] }
    ];
    milestones = [
      { name: 'Agenda Finalized', completionDay: 2 },
      { name: 'Materials Ready', completionDay: 4 },
      { name: 'Meeting Conducted', completionDay: 6 },
      { name: 'Follow-up Complete', completionDay: 7 }
    ];
    recommendations = [
      'Send the agenda 48 hours before the meeting',
      'Keep the meeting focused and on schedule',
      'Assign a dedicated note-taker',
      'End with clear action items and owners',
      'Follow up within 24 hours of the meeting'
    ];
  } else if (goalLower.includes('read') || goalLower.includes('book') || goalLower.includes('learn') || goalLower.includes('study')) {
    summary = "A systematic learning plan to help you master new knowledge effectively.";
    totalDays = 14;
    tasks = [
      { id: 1, title: 'Set clear learning objectives', description: 'Define what you want to learn and why', priority: 'High', estimatedHours: 1, category: 'Planning', dependencies: [] },
      { id: 2, title: 'Gather learning resources', description: 'Find books, courses, videos, and articles', priority: 'High', estimatedHours: 2, category: 'Planning', dependencies: [1] },
      { id: 3, title: 'Create a study schedule', description: 'Plan daily or weekly learning sessions', priority: 'High', estimatedHours: 1, category: 'Planning', dependencies: [1] },
      { id: 4, title: 'Learn fundamentals', description: 'Start with basic concepts and principles', priority: 'High', estimatedHours: 8, category: 'Development', dependencies: [2, 3] },
      { id: 5, title: 'Take notes and summarize', description: 'Document key concepts and insights', priority: 'Medium', estimatedHours: 4, category: 'Planning', dependencies: [4] },
      { id: 6, title: 'Practice with exercises', description: 'Apply what you learned through practice', priority: 'High', estimatedHours: 10, category: 'Development', dependencies: [4] },
      { id: 7, title: 'Work on a project', description: 'Build something using your new knowledge', priority: 'High', estimatedHours: 12, category: 'Development', dependencies: [6] },
      { id: 8, title: 'Review and consolidate', description: 'Review all materials and fill gaps', priority: 'Medium', estimatedHours: 4, category: 'Testing', dependencies: [5, 7] }
    ];
    milestones = [
      { name: 'Study Plan Created', completionDay: 2 },
      { name: 'Basics Mastered', completionDay: 6 },
      { name: 'Practical Skills Developed', completionDay: 10 },
      { name: 'Learning Complete', completionDay: 14 }
    ];
    recommendations = [
      'Use active recall and spaced repetition for better retention',
      'Teach others what you learn to deepen understanding',
      'Take regular breaks to avoid burnout',
      'Focus on one topic at a time',
      'Build real projects to apply your knowledge'
    ];
  } else {
    // Generic task breakdown
    summary = `A structured approach to achieve your goal: ${goal}`;
    tasks = [
      { id: 1, title: 'Research and analyze', description: `Gather information and understand requirements for: ${goal}`, priority: 'High', estimatedHours: 4, category: 'Planning', dependencies: [] },
      { id: 2, title: 'Break down into subtasks', description: 'Create a detailed list of all required tasks', priority: 'High', estimatedHours: 2, category: 'Planning', dependencies: [1] },
      { id: 3, title: 'Identify required resources', description: 'List tools, materials, and people needed', priority: 'Medium', estimatedHours: 2, category: 'Planning', dependencies: [1] },
      { id: 4, title: 'Create action plan', description: 'Organize tasks with priorities and timeline', priority: 'High', estimatedHours: 2, category: 'Planning', dependencies: [2, 3] },
      { id: 5, title: 'Execute initial tasks', description: 'Start working on high-priority items', priority: 'High', estimatedHours: 12, category: 'Development', dependencies: [4] },
      { id: 6, title: 'Review progress', description: 'Check if you are on track and adjust', priority: 'Medium', estimatedHours: 2, category: 'Testing', dependencies: [5] },
      { id: 7, title: 'Complete remaining work', description: 'Finish all outstanding tasks', priority: 'High', estimatedHours: 10, category: 'Development', dependencies: [6] },
      { id: 8, title: 'Final review and wrap-up', description: 'Ensure everything is complete and documented', priority: 'High', estimatedHours: 3, category: 'Testing', dependencies: [7] }
    ];
    milestones = [
      { name: 'Planning Complete', completionDay: 3 },
      { name: 'Execution Started', completionDay: 5 },
      { name: 'Mid-point Review', completionDay: 9 },
      { name: 'Goal Achieved', completionDay: 14 }
    ];
    recommendations = [
      'Break complex tasks into smaller manageable pieces',
      'Focus on one task at a time to maintain quality',
      'Track your progress daily',
      'Ask for help when stuck',
      'Celebrate small wins along the way'
    ];
  }
  
  // Calculate timeline for each task
  const timeline = {};
  let currentDay = 1;
  
  tasks.forEach(task => {
    const duration = Math.ceil(task.estimatedHours / 8);
    timeline[task.id] = {
      startDay: currentDay,
      endDay: currentDay + duration - 1
    };
    currentDay += duration;
  });
  
  totalDays = Math.max(totalDays, currentDay - 1);
  
  return {
    goal: goal,
    summary: summary,
    tasks: tasks,
    timeline: timeline,
    milestones: milestones,
    recommendations: recommendations,
    totalEstimatedDays: totalDays,
    createdAt: new Date().toISOString()
  };
}

// API endpoint to generate task plan
app.post('/api/generate-plan', async (req, res) => {
  try {
    const { goal } = req.body;
    
    if (!goal) {
      return res.status(400).json({ error: 'Goal is required' });
    }
    
    console.log('Generating plan for goal:', goal);
    
    const planData = generateLocalTaskPlan(goal);
    
    const plan = {
      id: planIdCounter++,
      ...planData
    };
    
    plans.push(plan);
    
    res.json({
      success: true,
      plan: plan
    });
  } catch (error) {
    console.error('Error generating plan:', error);
    res.status(500).json({ error: 'Failed to generate task plan' });
  }
});

// Get all saved plans
app.get('/api/plans', (req, res) => {
  res.json({
    success: true,
    plans: plans
  });
});

// Get specific plan
app.get('/api/plans/:id', (req, res) => {
  const plan = plans.find(p => p.id === parseInt(req.params.id));
  if (plan) {
    res.json({ success: true, plan });
  } else {
    res.status(404).json({ error: 'Plan not found' });
  }
});

// Delete a plan
app.delete('/api/plans/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = plans.findIndex(p => p.id === id);
  
  if (index !== -1) {
    plans.splice(index, 1);
    res.json({ success: true, message: 'Plan deleted' });
  } else {
    res.status(404).json({ error: 'Plan not found' });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📋 API endpoint: http://localhost:${PORT}/api`);
  console.log('🚀 Local task planner ready - No API keys needed!');
});