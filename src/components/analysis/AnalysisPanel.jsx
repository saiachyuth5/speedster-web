/**
 * AnalysisPanel Component
 * Displays AI analysis results
 */

import { Zap } from 'lucide-react';
import { Card } from '../common';

export const AnalysisPanel = ({ analysis }) => {
  if (!analysis) {
    return (
      <Card className="text-center">
        <p className="text-gray-600">No analysis available yet.</p>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <div className="flex items-center mb-6">
          <Zap className="text-teal-600 mr-2" size={28} />
          <h2 className="text-2xl font-bold text-gray-800">AI Analysis</h2>
        </div>
        <p className="text-gray-700 mb-8 leading-relaxed text-lg">{analysis.summary}</p>
        
        <div className="space-y-4">
          {analysis.insights && analysis.insights.map(({ title, detail, type }, idx) => {
            const borderColor = type === 'tip' ? 'border-blue-500' :
                              type === 'positive' ? 'border-green-500' :
                              type === 'warning' ? 'border-yellow-500' : 'border-teal-500';
            
            return (
              <div key={idx} className={`bg-gray-50 rounded-lg p-4 border-l-4 ${borderColor}`}>
                <div className="font-semibold text-gray-800 mb-1">{title}</div>
                <div className="text-gray-600 text-sm">{detail}</div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <h3 className="font-bold text-gray-800 mb-6 text-xl">Recommendations</h3>
        <ul className="space-y-5">
          {analysis.recommendations && analysis.recommendations.map(({ title, detail }, idx) => (
            <li key={idx} className="text-gray-700">
              <div className="font-semibold mb-1">{title}</div>
              <div className="text-gray-600 text-sm">{detail}</div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
};
