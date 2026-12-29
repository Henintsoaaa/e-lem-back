import { Injectable, Logger } from '@nestjs/common';
import { createTransport } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  async envoyer(
    to: string,
    subject: string,
    lien: string,
    libelleBouton = 'Continuer',
  ) {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, NODE_ENV } =
      process.env;

    if (!SMTP_HOST) {
      if (NODE_ENV === 'production') {
        throw new Error('SMTP non configuré');
      }

      this.logger.warn(`[DEV] ${subject} : ${lien}`);
      return;
    }

    const safeSubject = this.escapeHtml(subject);
    const safeButtonLabel = this.escapeHtml(libelleBouton);
    const safeLink = this.escapeHtml(lien);

    const html = `
      <!DOCTYPE html>
      <html lang="fr">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>${safeSubject}</title>
        </head>

        <body style="
          margin: 0;
          padding: 32px 16px;
          background-color: #F5F6FA;
          font-family: Arial, Helvetica, sans-serif;
        ">
          <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            border="0"
          >
            <tr>
              <td align="center">
                <table
                  role="presentation"
                  width="100%"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="
                    max-width: 560px;
                    background-color: #FFFFFF;
                    border-radius: 16px;
                  "
                >
                  <tr>
                    <td align="center" style="padding: 36px 28px;">

                      <h1 style="
                        margin: 0 0 24px;
                        color: #2A255E;
                        font-size: 26px;
                      ">
                        Mpanazava E-learning
                      </h1>

                      <h2 style="
                        margin: 0 0 16px;
                        color: #2A255E;
                        font-size: 21px;
                      ">
                        ${safeSubject}
                      </h2>

                      <p style="
                        margin: 0 0 28px;
                        color: #555555;
                        font-size: 15px;
                        line-height: 1.7;
                      ">
                        Clique sur le bouton ci-dessous pour continuer.
                      </p>

                      <table
                        role="presentation"
                        cellspacing="0"
                        cellpadding="0"
                        border="0"
                      >
                        <tr>
                          <td
                            align="center"
                            bgcolor="#2A255E"
                            style="border-radius: 10px;"
                          >
                            <a
                              href="${safeLink}"
                              style="
                                display: inline-block;
                                padding: 15px 30px;
                                color: #FFFFFF;
                                text-decoration: none;
                                font-size: 15px;
                                font-weight: bold;
                                border-radius: 10px;
                              "
                            >
                              ${safeButtonLabel}
                            </a>
                          </td>
                        </tr>
                      </table>

                      <p style="
                        margin: 28px 0 0;
                        color: #888888;
                        font-size: 13px;
                        line-height: 1.6;
                      ">
                        Si tu n'es pas à l'origine de cette demande,
                        tu peux ignorer cet e-mail.
                      </p>

                      <p style="
                        margin: 24px 0 0;
                        color: #50B6B7;
                        font-size: 13px;
                        font-weight: bold;
                      ">
                        Mpanazava E-learning
                      </p>

                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    const text = `${subject}

Clique sur le lien suivant pour continuer :
${lien}

Si tu n'es pas à l'origine de cette demande, ignore cet e-mail.

Mpanazava E-learning`;

    try {
      await createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT ?? 587),
        secure: Number(SMTP_PORT ?? 587) === 465,
        auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
      }).sendMail({
        from: MAIL_FROM || SMTP_USER,
        to,
        subject,
        html,
        text,
      });

      this.logger.log(`E-mail envoyé à ${to}`);
    } catch (e) {
      this.logger.error(
        "Envoi de l'e-mail impossible",
        e instanceof Error ? e.stack : undefined,
      );
    }
  }
}
