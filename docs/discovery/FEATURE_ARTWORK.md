# Featured illustrations (N-018)

Owner request: 4a868440-02c3-48bf-9497-b8066fe6bea8. Norm scenes illustrate the featured job. They do not depict the source author, prove an outcome, or turn a failed attempt into a success. The article remains the account of the real person.

## Art direction

Use `public/norm-default.jpg` as the identity reference for every generation. Keep the older face, silver hair, black rectangular glasses and tactile sculpted/felt style. Use pale lavender, warm ivory, charcoal and a small orange accent. Keep one task, one character and two or three task objects in a calm 3:2 landscape scene. Avoid words, logos, screenshots, floating interfaces and generic robot imagery. Keep the face and important props inside the central safe area; inspect the actual crop on desktop and the complete scene on mobile.

Change the action and objects for the job: forms and an email laptop for document preparation; a repair counter, phone and booking diary for customer requests; student notes and a lesson plan for mentoring. These are illustrative scene directions, not extra factual details to add to articles. For failures show the attempt or a relevant review moment, never a successful result that did not happen.

## Production step after article acceptance

1. Select the featured entry from the accepted catalogue; use its title, summary and human review boundary to write a short scene brief. Generate only for a selected feature, rather than every discovered lead.
2. Use the installed imagegen skill's built-in tool with the canonical mascot as reference. Append the scene brief to the fixed art direction above. Keep the exact prompt alongside the asset; `artwork/investment-forms-v1.txt` is the first example. The tool does not guarantee identical character details across scenes.
3. Review the rendered result for character consistency, hands, props, factual implications, contrast and desktop/mobile crop. A generated image is a candidate until inspected; revision may be needed. Keep generation independent of article acceptance so an artwork failure does not alter source-backed text.
4. Copy the full generated image into ignored `.research/feature-artwork/` for the working archive. Export versioned 640px and 1280px WebP files into `public/discovery/`, without overwriting existing versions. Record case ID, alt text, dimensions, reference hash, prompt path, output hashes, generation date and review note in `data/discovery-artwork.json`. Mark reviewed only after inspection.
5. The card joins reviewed artwork by exact case ID; it never reuses a different story's picture. With no reviewed artwork it renders a full-width text card. Use a responsive srcset and explicit dimensions. Review the preview before the deliberate noindex release.

## Current automation boundary

The research/writing pipeline remains v13. This change establishes the art direction, first generated asset and reviewed asset intake; it does not install an unattended image-generation stage. A supervised artwork step can use the same brief after independent article review and before the existing deliberate snapshot release. Built-in tool access must exist in that session. If unavailable, report it; do not silently substitute a paid API or a placeholder. Scheduling and automatic publication remain unauthorised.

The pilot is `mira-investment-document-preparation`, using Norm reviewing paperwork beside a laptop. Its scene has been visually inspected and exported in two sizes. Norm is the house mascot, not Andrei Anisimov.
