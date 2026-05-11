

interface EmailTemplateOptions {
  title?: string;
  previewText?: string;
  greeting?: string;
  content: string; 
  button?: {
    text: string;
    url: string;
  };
  disclaimer?: string;
}

export function getEmailHtml({
  title = "Celestial Beauty",
  previewText,
  greeting,
  content,
  button,
  disclaimer,
}: EmailTemplateOptions): string {
  const preview = previewText ? `<div style="display: none; max-height: 0px; overflow: hidden;">${previewText}</div>` : "";
  const greetingHtml = greeting ? `<p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">${greeting}</p>` : "";
  const buttonHtml = button
    ? `
        <div style="text-align: center; margin: 35px 0;">
          <a href="${button.url}" style="background-color: #111; color: #fff; padding: 14px 28px; text-decoration: none; font-size: 14px; font-weight: bold; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px; display: inline-block;">
            ${button.text}
          </a>
        </div>
      `
    : "";
  
  const disclaimerHtml = disclaimer
    ? `<p style="font-size: 14px; color: #666; margin-bottom: 20px;">${disclaimer}</p>`
    : "";

  return `
    <div style="font-family: serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; padding: 40px; border-radius: 8px;">
      ${preview}
      <h1 style="font-style: italic; color: #111; text-align: center; margin-bottom: 30px;">${title}</h1>
      ${greetingHtml}
      <div style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        ${content}
      </div>
      ${buttonHtml}
      ${disclaimerHtml}
      <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
      <p style="font-size: 12px; color: #999; text-align: center; margin-top: 20px;">
        &copy; ${new Date().getFullYear()} Celestial Beauty Inc. All rights reserved.
      </p>
    </div>
  `;
}
