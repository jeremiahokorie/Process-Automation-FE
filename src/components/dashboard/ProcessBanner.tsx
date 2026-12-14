import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Search, CheckCircle, Printer, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProcessStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    title: 'Application',
    description: 'Fill and submit your registration form online',
    icon: <FileText className="w-6 h-6" />,
    color: 'text-blue-600',
  },
  {
    title: 'Verification',
    description: 'Our officers review and verify your documents',
    icon: <Search className="w-6 h-6" />,
    color: 'text-orange-600',
  },
  {
    title: 'Approval',
    description: 'Final review and administrative sign-off',
    icon: <CheckCircle className="w-6 h-6" />,
    color: 'text-green-600',
  },
  {
    title: 'Permit/License',
    description: 'Your official document is generated and ready',
    icon: <Printer className="w-6 h-6" />,
    color: 'text-purple-600',
  },
];

const ProcessBanner: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % PROCESS_STEPS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative overflow-hidden bg-white rounded-3xl shadow-sm border border-slate-100 p-8 mb-10">
      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Left Side: Text Content */}
        <div className="max-w-md space-y-3 text-center md:text-left">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            The Process
          </h2>
          <p className="text-slate-500 font-medium leading-relaxed">
            From application to approval, we've simplified every step to make your process seamless.
          </p>
        </div>

        {/* Right Side: Automated Stage Navigation */}
        <div className="flex-1 w-full max-w-2xl">
          <div className="relative flex items-center justify-between gap-4">
            {PROCESS_STEPS.map((step, index) => (
              <div key={index} className="flex-1 relative">
                {/* Connector Line */}
                {index !== PROCESS_STEPS.length - 1 && (
                  <div className="absolute left-1/2 top-5 w-full h-0.5 bg-slate-100 -z-10">
                    <motion.div
                      className="h-full bg-blue-500"
                      initial={{ width: "0%" }}
                      animate={{ width: currentStep >= index ? "100%" : "0%" }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                )}

                <div className="flex flex-col items-center text-center space-y-3">
                  {/* Icon Circle */}
                  <motion.div
                    animate={{
                      scale: currentStep === index ? 1.2 : 1,
                      backgroundColor: currentStep === index ? 'rgb(239 246 255)' : 'rgb(248 249 250)'
                    }}
                    className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm border",
                      currentStep === index ? "border-blue-200" : "border-slate-100"
                    )}
                  >
                    <span className={cn("transition-colors duration-300", step.color)}>
                      {step.icon}
                    </span>
                  </motion.div>

                  {/* Step Label */}
                  <div className="absolute -bottom-8 w-full text-center">
                    <AnimatePresence mode="wait">
                      {currentStep === index && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.3 }}
                          className="px-2"
                        >
                          <p className="text-xs font-bold text-slate-900">{step.title}</p>
                          <p className="text-[10px] text-slate-500 leading-tight hidden md:block">
                            {step.description}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Indicators (Dots) */}
      <div className="flex justify-center gap-2 mt-12">
        {PROCESS_STEPS.map((_, index) => (
          <div
            key={index}
            className={cn(
              "w-1.5 h-1.5 rounded-full transition-all duration-300",
              currentStep === index ? "bg-blue-600 w-4" : "bg-slate-300"
            )}
          />
        ))}
      </div>
    </div>
  );
};

export default ProcessBanner;
