-- Insert default resource categories
INSERT INTO public.resource_categories (name, description, icon, color) VALUES
('Mental Health', 'Resources for mental wellness, stress management, and emotional support', 'brain', '#8B5CF6'),
('Physical Fitness', 'Exercise programs, workout guides, and physical wellness resources', 'dumbbell', '#10B981'),
('Nutrition', 'Healthy eating guides, meal plans, and nutritional information', 'apple', '#F59E0B'),
('Sleep & Rest', 'Sleep hygiene, relaxation techniques, and rest optimization', 'moon', '#6366F1'),
('Study & Academic', 'Academic stress management and study wellness tips', 'book-open', '#EF4444'),
('Social Wellness', 'Building relationships and community connections', 'users', '#EC4899');

-- Insert sample health resources
INSERT INTO public.health_resources (title, description, content, category_id, resource_type, tags, is_featured) VALUES
(
  'Managing Academic Stress',
  'Learn effective strategies to handle academic pressure and maintain mental wellness during exams.',
  'Academic stress is a common experience for students. Here are proven strategies to manage it effectively...',
  (SELECT id FROM public.resource_categories WHERE name = 'Mental Health'),
  'article',
  ARRAY['stress', 'academics', 'mental health', 'coping strategies'],
  true
),
(
  '15-Minute Morning Workout',
  'Quick and effective morning exercises to energize your day and improve physical fitness.',
  'Start your day with this energizing 15-minute workout routine designed specifically for students...',
  (SELECT id FROM public.resource_categories WHERE name = 'Physical Fitness'),
  'article',
  ARRAY['exercise', 'morning routine', 'fitness', 'energy'],
  true
),
(
  'Healthy Eating on a Budget',
  'Nutritious meal ideas and shopping tips for students on a tight budget.',
  'Eating healthy as a student doesn''t have to break the bank. Here''s how to maintain good nutrition...',
  (SELECT id FROM public.resource_categories WHERE name = 'Nutrition'),
  'article',
  ARRAY['nutrition', 'budget', 'meal planning', 'healthy eating'],
  true
),
(
  'Sleep Hygiene for Students',
  'Essential tips for better sleep quality and establishing healthy sleep patterns.',
  'Good sleep is crucial for academic performance and overall health. Learn how to optimize your sleep...',
  (SELECT id FROM public.resource_categories WHERE name = 'Sleep & Rest'),
  'article',
  ARRAY['sleep', 'rest', 'health', 'productivity'],
  false
);

-- Insert sample wellness programs
INSERT INTO public.wellness_programs (title, description, program_type, duration_weeks, difficulty_level, max_participants, start_date, end_date) VALUES
(
  'Mindfulness & Meditation Challenge',
  'A 4-week program to develop mindfulness skills and reduce stress through daily meditation practice.',
  'mental_health',
  4,
  'beginner',
  50,
  CURRENT_DATE + INTERVAL '1 week',
  CURRENT_DATE + INTERVAL '5 weeks'
),
(
  'Campus Fitness Bootcamp',
  'High-intensity interval training sessions designed to improve overall fitness and build community.',
  'fitness',
  8,
  'intermediate',
  25,
  CURRENT_DATE + INTERVAL '2 weeks',
  CURRENT_DATE + INTERVAL '10 weeks'
),
(
  'Healthy Cooking Workshop Series',
  'Learn to prepare nutritious, budget-friendly meals with hands-on cooking workshops.',
  'nutrition',
  6,
  'beginner',
  20,
  CURRENT_DATE + INTERVAL '1 week',
  CURRENT_DATE + INTERVAL '7 weeks'
),
(
  'Stress Management Masterclass',
  'Comprehensive program covering various stress management techniques and coping strategies.',
  'stress_management',
  3,
  'beginner',
  40,
  CURRENT_DATE + INTERVAL '3 days',
  CURRENT_DATE + INTERVAL '3 weeks'
);
