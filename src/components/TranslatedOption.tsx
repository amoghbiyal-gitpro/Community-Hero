import React, { useState, useEffect } from "react";
import { getTranslation } from "@/src/lib/translation";

interface TranslatedOptionProps extends React.OptionHTMLAttributes<HTMLOptionElement> {
  text: string;
  language: string;
  value?: string;
}

export default function TranslatedOption({ text, language, ...props }: TranslatedOptionProps) {
  const [translatedText, setTranslatedText] = useState(text);

  useEffect(() => {
    let active = true;
    getTranslation(text, language).then((translated) => {
      if (active) {
        setTranslatedText(translated || text);
      }
    });
    return () => {
      active = false;
    };
  }, [text, language]);

  return (
    <option {...props}>
      {translatedText}
    </option>
  );
}
