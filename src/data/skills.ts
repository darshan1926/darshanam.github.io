export type SkillSubgroup = { label: string; items: string[] }

export type SkillGroup = {
  id: string
  label: string
  color: string
  items: string[]
  note: string
  learning?: boolean
  subgroups?: SkillSubgroup[]
}

const architectureDomains: SkillSubgroup[] = [
  {
    label: 'Requirements & system planning',
    items: ['Requirements and constraints', 'High-level design (HLD)', 'Low-level design (LLD)', 'Capacity estimation', 'Architecture trade-offs'],
  },
  {
    label: 'Application & API architecture',
    items: ['Modular monoliths', 'Microservices', 'Service boundaries', 'API and integration design', 'Event-driven architecture', 'Asynchronous job queues'],
  },
  {
    label: 'Distributed & data systems',
    items: ['Distributed systems', 'Caching strategies', 'Partitioning and replication', 'Consistency and transactions'],
  },
  {
    label: 'Scale, reliability & operations',
    items: ['Horizontal scaling', 'Load balancing', 'High availability', 'Fault tolerance', 'Service observability and health', 'Performance and cost optimization'],
  },
  {
    label: 'AI, LLM & agent platforms',
    items: ['AI/ML system architecture', 'Training and inference architecture'],
  },
]

const agenticDomains: SkillSubgroup[] = [
  {
    label: 'Agent patterns & planning',
    items: ['Autonomous agents', 'Single-agent systems', 'Multi-agent systems', 'Planner–executor patterns', 'Supervisor–worker patterns', 'Agent handoffs', 'Task decomposition'],
  },
  {
    label: 'Tool use & orchestration',
    items: ['Schema-based tool and function calling', 'Tool routing', 'Permission-aware tool access', 'Retries and error recovery', 'Workflow orchestration'],
  },
  {
    label: 'State, memory & retrieval',
    items: ['Stateful agent workflows', 'Conversation and task memory', 'RAG-grounded agents', 'Checkpoints and resumable tasks'],
  },
  {
    label: 'Automation & human oversight',
    items: ['Multi-step task automation', 'Human-in-the-loop review and approval', 'Automated review and fix reports'],
  },
  {
    label: 'Evaluation, observability & safety',
    items: ['Agent task-success evaluation', 'Tool-call evaluation', 'Trace and run observability', 'Escalation and safety boundaries'],
  },
]

const llmDomains: SkillSubgroup[] = [
  {
    label: 'LLM foundations & model selection',
    items: ['Large language models (LLMs)', 'Open-source and open-weight models', 'Instruction-tuned models', 'Multimodal LLMs', 'Tokenization and context windows', 'Model selection and trade-offs'],
  },
  {
    label: 'Prompt & context engineering',
    items: ['Prompt engineering', 'System and task prompts', 'Few-shot prompting', 'Structured outputs', 'Context and long-context engineering'],
  },
  {
    label: 'Fine-tuning & model adaptation',
    items: ['Supervised fine-tuning (SFT)', 'Parameter-efficient fine-tuning (LoRA, QLoRA)', 'Domain adaptation', 'Instruction-data preparation', 'Fine-tuning evaluation'],
  },
  {
    label: 'RAG data & indexing',
    items: ['Retrieval-augmented generation (RAG)', 'Document parsing and normalization', 'Chunking strategies', 'Metadata enrichment', 'Text embeddings', 'Vector indexing with ChromaDB', 'Knowledge-base refresh pipelines'],
  },
  {
    label: 'Retrieval & grounded generation',
    items: ['Dense and keyword retrieval', 'Hybrid search', 'Query rewriting and re-ranking', 'Metadata filtering', 'Graph and multimodal RAG', 'Citations and source grounding'],
  },
  {
    label: 'Evaluation & optimization',
    items: ['Retrieval quality evaluation', 'Grounded answer quality (faithfulness and hallucination checks)', 'Offline evaluation datasets'],
  },
  {
    label: 'Serving, safety & operations',
    items: ['LLM API serving and streaming', 'Model routing and fallbacks', 'LLM guardrails', 'Output validation'],
  },
]

const machineLearningDomains: SkillSubgroup[] = [
  {
    label: 'Foundations & data preparation',
    items: ['Artificial intelligence', 'Machine learning', 'Deep learning', 'Data science', 'Exploratory data analysis', 'Feature engineering', 'Train/validation/test design', 'Cross-validation', 'Data leakage and class-imbalance handling'],
  },
  {
    label: 'Classical & statistical machine learning',
    items: ['Regression', 'Classification', 'Tree ensembles (random forests, gradient boosting)', 'Support vector machines', 'Naive Bayes', 'Clustering', 'Dimensionality reduction', 'Anomaly detection', 'Recommendation systems'],
  },
  {
    label: 'Deep learning architectures',
    items: ['Neural networks (MLPs)', 'Convolutional neural networks (CNNs)', 'Recurrent networks (LSTM, GRU)', 'Transformer architectures (including vision transformers)', 'Autoencoders (VAEs)', 'Generative adversarial networks (GANs)', 'Diffusion models'],
  },
  {
    label: 'Language & text intelligence',
    items: ['Natural language processing (NLP)', 'Text classification', 'Named-entity recognition', 'Text summarization'],
  },
  {
    label: 'Computer vision & image intelligence',
    items: ['Image classification', 'Object detection', 'Image segmentation', 'Document AI and OCR', 'Image denoising', 'Generative vision'],
  },
  {
    label: 'Forecasting & decision models',
    items: ['Time-series analysis', 'Demand forecasting', 'Predictive maintenance and remaining useful life (RUL)', 'Reinforcement learning', 'Decision modeling'],
  },
  {
    label: 'Model evaluation & responsible AI',
    items: ['Classification metrics (precision, recall, F1)', 'Explainability', 'Fairness and bias awareness', 'Robustness'],
  },
]

const programmingDomains: SkillSubgroup[] = [
  {
    label: 'Programming languages',
    items: ['Python', 'SQL', 'C', 'C++', 'JavaScript', 'TypeScript', 'HTML', 'CSS'],
  },
  {
    label: 'Application & API development',
    items: ['React', 'Node.js', 'FastAPI', 'Flask', 'REST API development'],
  },
  {
    label: 'Software engineering foundations',
    items: ['Object-oriented programming', 'Data structures and algorithms', 'Reusable components', 'Debugging and testing', 'Version control workflows'],
  },
  {
    label: 'Data pipelines & processing',
    items: ['Data ingestion', 'ETL and ELT', 'Data cleaning and transformation', 'Data validation and quality', 'Batch and stream processing', 'Pipeline orchestration with Apache Airflow'],
  },
  {
    label: 'Distributed & big-data processing',
    items: ['Distributed processing with Apache Spark and Hadoop', 'Parallel and large-scale data workloads', 'Data lake and warehouse concepts'],
  },
  {
    label: 'Databases & data modeling',
    items: ['MySQL', 'MongoDB', 'Neo4j', 'Relational data modeling', 'Indexing and query design'],
  },
]

const platformDomains: SkillSubgroup[] = [
  {
    label: 'Cloud platforms & architecture',
    items: ['AWS', 'Microsoft Azure', 'Cloud architecture', 'Cloud infrastructure (compute, storage, networking)', 'Cloud-native patterns', 'Serverless concepts'],
  },
  {
    label: 'Containers & delivery',
    items: ['Docker', 'Kubernetes', 'CI/CD pipelines with Jenkins', 'Deployment automation'],
  },
  {
    label: 'MLOps & model lifecycle',
    items: ['Experiment tracking with MLflow', 'Data and model versioning with DVC', 'Model registry', 'Reproducible ML pipelines', 'Model deployment', 'Model monitoring and drift detection'],
  },
  {
    label: 'AI frameworks',
    items: ['LangChain', 'LlamaIndex'],
  },
  {
    label: 'AI-assisted engineering tools',
    items: ['Claude', 'OpenAI Codex'],
  },
]

export const skillGroups: SkillGroup[] = [
  {
    id: 'intelligence', label: 'AI / ML / Deep Learning', color: '#8db8ff',
    items: machineLearningDomains.flatMap((domain) => domain.items),
    subgroups: machineLearningDomains,
    note: 'A broad map of AI, statistical ML, deep learning, language, vision, forecasting, and evaluation topics.',
  },
  {
    id: 'llm', label: 'LLM / RAG Engineering', color: '#7ce1e1',
    items: llmDomains.flatMap((domain) => domain.items),
    subgroups: llmDomains,
    note: 'LLM engineering from model selection and adaptation through retrieval, evaluation, serving, and safety.',
  },
  {
    id: 'agents', label: 'Agentic AI & Automation', color: '#a8e8ce',
    items: agenticDomains.flatMap((domain) => domain.items),
    subgroups: agenticDomains,
    note: 'Agent patterns spanning planning, tool orchestration, workflow automation, evaluation, and controlled execution.',
  },
  {
    id: 'architecture', label: 'System Design & AI Architecture', color: '#c1a0ff',
    items: architectureDomains.flatMap((domain) => domain.items),
    subgroups: architectureDomains,
    note: 'Architecture domains spanning software, distributed data systems, cloud operations, and AI/LLM platforms.',
  },
  {
    id: 'programming', label: 'Programming & Data Engineering', color: '#f2cd81',
    items: programmingDomains.flatMap((domain) => domain.items),
    subgroups: programmingDomains,
    note: 'Programming languages, application development, software engineering, data pipelines, distributed processing, and database systems.',
  },
  {
    id: 'platform', label: 'Cloud, MLOps & AI Tools', color: '#ffb28e',
    items: platformDomains.flatMap((domain) => domain.items),
    subgroups: platformDomains,
    note: 'Cloud platforms, deployment workflows, MLOps lifecycle, AI frameworks, and AI engineering tools.',
  },
  {
    id: 'security', label: 'Cybersecurity Foundations', color: '#87d9c1', learning: true,
    items: [
      'Defensive cybersecurity foundations (learning)', 'AI/LLM security and secure design',
      'Prompt injection awareness', 'Threat modeling',
      'Data privacy',
    ],
    note: 'A current learning area: building foundations in defensive cybersecurity and AI security.',
  },
  {
    id: 'robotics', label: 'Robotics & Autonomous Systems', color: '#e69bea', learning: true,
    items: [
      'Robotics fundamentals (learning)', 'Robot perception (vision and sensor input)',
      'Sensors and actuators', 'Autonomous systems concepts',
      'Embodied AI concepts',
    ],
    note: 'A current learning area: exploring robotics, perception, and autonomous systems.',
  },
]
