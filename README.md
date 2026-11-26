<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/d4b10552-7c60-4474-9634-b88e19734c66

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

---

## Universal Question-to-Game Pipeline

ดูรายละเอียดการใช้งานและสเปกฟอร์แมตกลางได้ที่ [PIPELINE_README.md](file:///D:/WORK/Tonhom/PIPELINE_README.md)
- Schema: [question-schema.json](file:///D:/WORK/Tonhom/question-schema.json)
- Registry: [game-registry.json](file:///D:/WORK/Tonhom/game-registry.json)
- Adapter: `node adapt-questions.js <question-bank.json> [output-dir]`
- Validator: `node validate-questions.js <game-input.json> [game-id]`
- Examples: 7 เกมใน [examples/](file:///D:/WORK/Tonhom/examples/)
