import { Request, Response } from 'express';

export const generate = async (req: Request, res: Response) => {
  const { prompt, image_url } = req.body;
  try {
    // تصحيح طريقة الاستيراد للتعامل مع ES Modules
    const puterModule = await import('puter');
    const puter = puterModule.default || puterModule;
    
    if (!process.env.PUTER_API_KEY) {
      return res.status(500).json({ success: false, error: 'PUTER_API_KEY is not configured.' });
    }
    
    puter.setApiKey(process.env.PUTER_API_KEY);
    const result = await puter.ai.txt2img(prompt, {
      model: "black-forest-labs/flux.1-kontext-pro",
      image_url: image_url
    });
    
    res.json({ success: true, src: result.src });
  } catch (err: any) {
    console.error('[PuterController] Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};
