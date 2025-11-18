import React, { useMemo } from 'react';

interface ImageGalleryProps {
  keywords: string;
  onImageSelect: (url: string) => void;
  onClose: () => void;
}

const generateKeywordCombinations = (text: string): string[] => {
    const commonWords = new Set(['a', 'an', 'the', 'is', 'in', 'with', 'and', 'for', 'to', 'built', 'using', 'application', 'server']);
    const tokens = text.toLowerCase().replace(/[^a-z0-9\s-]/g, '').split(/\s+/);
    const uniqueKeywords = [...new Set(tokens.filter(t => t.length > 2 && !commonWords.has(t)))];
    
    if (uniqueKeywords.length < 2) {
        return ['technology', 'code', 'abstract', 'modern', 'design', 'web'];
    }

    const combinations = new Set<string>();
    combinations.add(uniqueKeywords.slice(0, 2).join(','));
    if (uniqueKeywords.length > 2) combinations.add(uniqueKeywords.slice(1, 3).join(','));
    if (uniqueKeywords.length > 3) combinations.add(uniqueKeywords.slice(2, 4).join(','));
    combinations.add(uniqueKeywords[0]);
    combinations.add(uniqueKeywords[1]);
    combinations.add('technology,' + uniqueKeywords[0]);

    return Array.from(combinations).slice(0, 6);
};


export const ImageGallery: React.FC<ImageGalleryProps> = ({ keywords, onImageSelect, onClose }) => {

  const imageUrls = useMemo(() => {
    const keywordSets = generateKeywordCombinations(keywords);
    return keywordSets.map(set => ({
        preview: `https://source.unsplash.com/400x250/?${set}&sig=${Math.random()}`,
        full: `https://source.unsplash.com/1200x600/?${set}`,
    }));
  }, [keywords]);

  const handleSelect = (url: string) => {
    onImageSelect(url);
    onClose();
  };

  return (
    <div 
        className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
        onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
          <h3 className="text-xl font-bold">Select a Banner Image</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl leading-none">&times;</button>
        </div>
        <div className="p-6 overflow-y-auto">
            <p className="text-gray-400 mb-4 text-sm">Click an image to select it for your README. Results are based on your project details.</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {imageUrls.map((url, index) => (
                    <div 
                        key={index} 
                        className="relative aspect-video bg-gray-700 rounded-md overflow-hidden cursor-pointer group"
                        onClick={() => handleSelect(url.full)}
                    >
                        <img src={url.preview} alt={`Generated from keywords: ${keywords}`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" loading="lazy" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <span className="text-white font-bold">Select</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};
