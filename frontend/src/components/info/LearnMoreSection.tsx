import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPaw, FaHeart, FaShieldAlt, FaUtensils, FaBath, FaRunning, FaGraduationCap, FaStethoscope, FaHome, FaCheckCircle } from 'react-icons/fa';

interface Topic {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: {
    subtitle: string;
    points: string[];
    tips?: string[];
  };
}

const topics: Topic[] = [
  {
    id: 'maintenance',
    title: 'Puppy Maintenance & Daily Care',
    icon: <FaPaw className="w-6 h-6" />,
    content: {
      subtitle: 'Essential daily care routines for your new puppy',
      points: [
        'Feed your puppy 3-4 times a day with high-quality puppy food',
        'Provide fresh, clean water at all times',
        'Establish a consistent potty training schedule',
        'Clean food and water bowls daily to prevent bacteria',
        'Brush your puppy\'s coat regularly to prevent matting',
        'Trim nails every 2-3 weeks to prevent overgrowth',
        'Check ears weekly for signs of infection or dirt buildup',
        'Maintain a clean sleeping area with washable bedding'
      ],
      tips: [
        'Puppies need 18-20 hours of sleep per day',
        'Create a safe space with a crate or playpen',
        'Use positive reinforcement for all training',
        'Keep household items that could be harmful out of reach'
      ]
    }
  },
  {
    id: 'feeding',
    title: 'Feeding & Nutrition',
    icon: <FaUtensils className="w-6 h-6" />,
    content: {
      subtitle: 'Proper nutrition for healthy growth',
      points: [
        'Choose age-appropriate puppy food (high protein, DHA for brain development)',
        'Feed according to breed size and activity level',
        'Avoid human food, especially chocolate, grapes, onions, and garlic',
        'Monitor portion sizes to prevent obesity',
        'Transition to adult food gradually between 12-24 months',
        'Consider breed-specific nutritional needs',
        'Provide treats in moderation (no more than 10% of daily calories)',
        'Feed at consistent times to establish routine'
      ],
      tips: [
        'Puppies under 3 months: 4 meals per day',
        'Puppies 3-6 months: 3 meals per day',
        'Puppies 6-12 months: 2-3 meals per day',
        'Always consult your veterinarian for specific dietary needs'
      ]
    }
  },
  {
    id: 'health',
    title: 'Health & Vaccinations',
    icon: <FaStethoscope className="w-6 h-6" />,
    content: {
      subtitle: 'Keeping your puppy healthy and protected',
      points: [
        'Complete initial vaccination series (6-8 weeks, 10-12 weeks, 14-16 weeks)',
        'Annual booster vaccinations and health checkups',
        'Regular deworming every 2-3 months',
        'Flea and tick prevention year-round',
        'Heartworm prevention starting at 8 weeks',
        'Monitor for signs of illness: lethargy, loss of appetite, vomiting, diarrhea',
        'Maintain dental hygiene with regular brushing',
        'Keep vaccination records in a safe place'
      ],
      tips: [
        'First vet visit should be within 48 hours of bringing puppy home',
        'Watch for signs of parvovirus, distemper, and kennel cough',
        'Spay/neuter between 6-9 months (consult your vet)',
        'Microchipping is recommended for permanent identification'
      ]
    }
  },
  {
    id: 'training',
    title: 'Training & Socialization',
    icon: <FaGraduationCap className="w-6 h-6" />,
    content: {
      subtitle: 'Building good behavior and social skills',
      points: [
        'Start basic commands early: sit, stay, come, down',
        'Socialize with people, other dogs, and different environments',
        'Use positive reinforcement (treats, praise, play)',
        'Be consistent with commands and expectations',
        'House training: take outside after meals, naps, and play',
        'Crate training helps with house training and provides security',
        'Puppy classes recommended starting at 8-12 weeks',
        'Address behavioral issues early before they become habits'
      ],
      tips: [
        'Critical socialization period: 3-16 weeks of age',
        'Keep training sessions short (5-10 minutes)',
        'Never use punishment - it damages trust',
        'Expose puppy to various sounds, surfaces, and experiences'
      ]
    }
  },
  {
    id: 'grooming',
    title: 'Grooming & Hygiene',
    icon: <FaBath className="w-6 h-6" />,
    content: {
      subtitle: 'Maintaining your puppy\'s appearance and cleanliness',
      points: [
        'Bathe every 2-4 weeks (or when dirty) with puppy-safe shampoo',
        'Brush coat daily for long-haired breeds, 2-3 times weekly for short-haired',
        'Clean eyes daily with damp cloth to prevent tear stains',
        'Brush teeth 2-3 times per week with dog-specific toothpaste',
        'Trim nails regularly to prevent splitting and discomfort',
        'Clean ears weekly with vet-approved ear cleaner',
        'Check and clean paw pads after outdoor activities',
        'Regular grooming helps detect skin issues, lumps, or parasites early'
      ],
      tips: [
        'Start grooming routines early so puppy gets used to handling',
        'Use positive reinforcement during grooming sessions',
        'Different breeds have different grooming needs',
        'Professional grooming may be needed for certain breeds'
      ]
    }
  },
  {
    id: 'exercise',
    title: 'Exercise & Play',
    icon: <FaRunning className="w-6 h-6" />,
    content: {
      subtitle: 'Physical and mental stimulation for a happy puppy',
      points: [
        'Puppies need age-appropriate exercise (5 minutes per month of age, twice daily)',
        'Provide safe toys for chewing and mental stimulation',
        'Supervised playtime prevents accidents and teaches boundaries',
        'Avoid over-exercising large breed puppies to protect growing joints',
        'Interactive games like fetch, hide-and-seek, and puzzle toys',
        'Daily walks help with socialization and training',
        'Playdates with other vaccinated puppies are beneficial',
        'Mental stimulation is as important as physical exercise'
      ],
      tips: [
        'Avoid strenuous exercise until growth plates close (12-18 months)',
        'Watch for signs of exhaustion: excessive panting, lagging behind',
        'Provide variety in activities to prevent boredom',
        'Exercise before meals helps with digestion'
      ]
    }
  },
  {
    id: 'safety',
    title: 'Home Safety & Puppy-Proofing',
    icon: <FaShieldAlt className="w-6 h-6" />,
    content: {
      subtitle: 'Creating a safe environment for your puppy',
      points: [
        'Remove toxic plants, chemicals, and medications from reach',
        'Secure electrical cords and outlets',
        'Keep small objects that could be swallowed out of reach',
        'Use baby gates to restrict access to dangerous areas',
        'Store food and trash in secure containers',
        'Keep toilet lids closed to prevent drowning',
        'Remove breakable items from low surfaces',
        'Ensure windows and balconies are secure'
      ],
      tips: [
        'Puppies explore with their mouths - assume everything is a chew toy',
        'Create a designated safe space (crate or playpen)',
        'Supervise closely during the first few months',
        'Keep emergency vet contact information easily accessible'
      ]
    }
  },
  {
    id: 'bonding',
    title: 'Building a Strong Bond',
    icon: <FaHeart className="w-6 h-6" />,
    content: {
      subtitle: 'Creating a lifelong friendship with your puppy',
      points: [
        'Spend quality time together daily through play and cuddling',
        'Establish routines for feeding, walks, and bedtime',
        'Use positive reinforcement to build trust',
        'Be patient and understanding during training',
        'Respect your puppy\'s need for rest and alone time',
        'Learn to read your puppy\'s body language and signals',
        'Involve all family members in care and training',
        'Celebrate small achievements and milestones'
      ],
      tips: [
        'Consistency in routine helps puppies feel secure',
        'Physical touch and gentle handling builds trust',
        'Training together strengthens your bond',
        'Remember: puppies are learning and need guidance, not punishment'
      ]
    }
  }
];

export const LearnMoreSection: React.FC = () => {
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);

  const toggleTopic = (topicId: string) => {
    setExpandedTopic(expandedTopic === topicId ? null : topicId);
  };

  return (
    <section className="py-20 bg-gradient-to-b from-white to-warm-50 border-t-2 border-warm-200">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-warm-800 mb-4">
            Learn More About Puppy Care
          </h2>
          <p className="text-lg text-warm-600 max-w-3xl mx-auto font-light">
            Essential information to help you provide the best care for your new furry family member
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {topics.map((topic, index) => (
            <motion.div
              key={topic.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-warm-200 hover:border-warm-300 transition-all"
            >
              <button
                onClick={() => toggleTopic(topic.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleTopic(topic.id);
                  }
                }}
                className="w-full p-6 text-left focus:outline-none focus:ring-2 focus:ring-warm-400 rounded-xl transition-all"
                aria-expanded={expandedTopic === topic.id}
                aria-controls={`topic-content-${topic.id}`}
              >
                <div className="flex items-center gap-4 mb-3">
                  <div className="p-3 bg-warm-100 rounded-lg text-warm-800">
                    {topic.icon}
                  </div>
                  <h3 id={`topic-title-${topic.id}`} className="text-xl font-bold text-warm-800 flex-1">
                    {topic.title}
                  </h3>
                  <motion.div
                    animate={{ rotate: expandedTopic === topic.id ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-warm-600"
                  >
                    ▼
                  </motion.div>
                </div>
                <p className="text-sm text-warm-600 ml-16">
                  {topic.content.subtitle}
                </p>
              </button>

              <AnimatePresence>
                {expandedTopic === topic.id && (
                  <motion.div
                    id={`topic-content-${topic.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                    role="region"
                    aria-labelledby={`topic-title-${topic.id}`}
                  >
                    <div className="px-6 pb-6 border-t-2 border-warm-100 pt-4">
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-semibold text-warm-800 mb-2 flex items-center gap-2">
                            <FaCheckCircle className="text-green-600" />
                            Key Points:
                          </h4>
                          <ul className="space-y-2 ml-6">
                            {topic.content.points.map((point, idx) => (
                              <li key={idx} className="text-sm text-warm-700 flex items-start gap-2">
                                <span className="text-warm-400 mt-1">•</span>
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        {topic.content.tips && (
                          <div className="mt-4 pt-4 border-t border-warm-100">
                            <h4 className="font-semibold text-warm-800 mb-2 flex items-center gap-2">
                              <FaHome className="text-warm-600" />
                              Pro Tips:
                            </h4>
                            <ul className="space-y-2 ml-6">
                              {topic.content.tips.map((tip, idx) => (
                                <li key={idx} className="text-sm text-warm-600 italic flex items-start gap-2">
                                  <span className="text-warm-400 mt-1">💡</span>
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 text-center"
        >
          <div className="bg-warm-100 rounded-xl p-6 max-w-3xl mx-auto border-2 border-warm-200">
            <p className="text-warm-800 font-medium mb-2">
              💚 Remember: Every puppy is unique!
            </p>
            <p className="text-sm text-warm-600">
              These are general guidelines. Always consult with your veterinarian for breed-specific advice and personalized care recommendations. 
              At MullaiFarm, we're here to support you throughout your puppy's journey.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

