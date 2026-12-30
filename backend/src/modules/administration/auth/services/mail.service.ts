import { BadRequestException, Injectable, Inject, forwardRef } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { ConfigurationsService } from '../../configurations/application/services/configurations.service';

@Injectable()
export class MailService {
  constructor(
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => ConfigurationsService))
    private readonly configurationsService: ConfigurationsService,
  ) {}

  private async getTransporterAndFrom(): Promise<{
    transporter: nodemailer.Transporter;
    from: string;
    systemName: string;
    corpName: string;
    primaryColor: string;
  }> {
    const settings = await this.configurationsService.getSystemSettings();

    const host = settings.smtpHost.trim();
    if (!host) {
      throw new BadRequestException(
        'No se ha configurado el servidor SMTP. Configure los parámetros de correo en Administración → Configuración.',
      );
    }

    const port = settings.smtpPort || 587;
    const user = settings.smtpUser.trim();
    const pass = settings.smtpPassword || '';
    const from = settings.mailFromEmail.trim() || user || 'no-reply@entidad.local';
    const secure = settings.smtpSecurity === 'ssl';

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      ...(user ? { auth: { user, pass } } : {}),
      ...(settings.smtpSecurity === 'none'
        ? { ignoreTLS: true }
        : {
            tls: {
              rejectUnauthorized: false,
            },
          }),
    });

    return {
      transporter,
      from,
      systemName: settings.systemName || 'Sistema Financiero',
      corpName: settings.corpName || 'Sistema FG Finanzas',
      primaryColor: settings.primaryColor || '#029686',
    };
  }

  async sendTestEmail(toEmail: string): Promise<void> {
    const { transporter, from, systemName, primaryColor } = await this.getTransporterAndFrom();
    await transporter.sendMail({
      from,
      to: toEmail,
      subject: `Prueba de Configuración SMTP — ${systemName}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2 style="color: ${primaryColor};">Conexión SMTP exitosa</h2>
          <p>Este es un correo de prueba enviado desde la configuración administrativa de <strong>${systemName}</strong>.</p>
          <p style="font-size: 12px; color: #666;">Fecha: ${new Date().toLocaleString('es-BO')}</p>
        </div>
      `,
    });
  }

  async sendResetPasswordEmail(email: string, firstName: string, token: string): Promise<void> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:9000';
    const { transporter, from, systemName, corpName } = await this.getTransporterAndFrom();
    
    // URL de redirección al formulario de restablecimiento en el frontend
    const resetUrl = `${frontendUrl}/login/reset-password?token=${token}`;

    const htmlContent = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Restablecer Contraseña</title>
      <style>
        body {
          font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background-color: #f4f6f9;
          margin: 0;
          padding: 0;
          -webkit-font-smoothing: antialiased;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background-color: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          overflow: hidden;
          border: 1px solid #eef2f5;
        }
        .header {
          background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
          padding: 30px 20px;
          text-align: center;
          color: #ffffff;
        }
        .header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
          letter-spacing: 0.5px;
        }
        .content {
          padding: 40px 30px;
          color: #333333;
          line-height: 1.6;
        }
        .greeting {
          font-size: 18px;
          font-weight: 600;
          color: #1e3c72;
          margin-bottom: 20px;
        }
        .text {
          font-size: 15px;
          color: #555555;
          margin-bottom: 30px;
        }
        .button-container {
          text-align: center;
          margin-bottom: 35px;
        }
        .button {
          display: inline-block;
          background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
          color: #ffffff !important;
          text-decoration: none;
          padding: 14px 30px;
          font-size: 15px;
          font-weight: 600;
          border-radius: 8px;
          box-shadow: 0 4px 10px rgba(30, 60, 114, 0.2);
          transition: all 0.3s ease;
        }
        .button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 14px rgba(30, 60, 114, 0.3);
        }
        .warning-card {
          background-color: #fcf8e3;
          border-left: 4px solid #f0ad4e;
          padding: 15px;
          border-radius: 6px;
          margin-bottom: 30px;
        }
        .warning-text {
          font-size: 13px;
          color: #8a6d3b;
          margin: 0;
        }
        .divider {
          border: 0;
          border-top: 1px solid #eef2f5;
          margin: 30px 0;
        }
        .footer {
          background-color: #f8fafc;
          padding: 20px 30px;
          text-align: center;
          font-size: 12px;
          color: #94a3b8;
          border-top: 1px solid #eef2f5;
        }
        .footer a {
          color: #1e3c72;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${systemName}</h1>
        </div>
        <div class="content">
          <div class="greeting">Hola, ${firstName}</div>
          <div class="text">
            Hemos recibido una solicitud para restablecer la contraseña de tu cuenta. 
            Para continuar con el proceso, por favor haz clic en el botón de abajo:
          </div>
          <div class="button-container">
            <a href="${resetUrl}" class="button" target="_blank">Restablecer Contraseña</a>
          </div>
          <div class="warning-card">
            <p class="warning-text">
              <strong>Importante:</strong> Este enlace de recuperación es válido únicamente por 15 minutos. 
              Si no fuiste tú quien solicitó este cambio, puedes ignorar este correo de forma segura.
            </p>
          </div>
          <hr class="divider">
          <div class="text" style="font-size: 13px; color: #64748b;">
            Si tienes problemas con el botón, copia y pega la siguiente URL en tu navegador:
            <br>
            <a href="${resetUrl}" style="color: #1e3c72; word-break: break-all;">${resetUrl}</a>
          </div>
        </div>
        <div class="footer">
          Este es un correo generado automáticamente, por favor no respondas a este mensaje.
          <br>
          © ${new Date().getFullYear()} ${corpName}. Todos los derechos reservados.
        </div>
      </div>
    </body>
    </html>
    `;

    await transporter.sendMail({
      from,
      to: email,
      subject: 'Recuperación de Contraseña',
      html: htmlContent,
    });
  }

  async sendOtpEmail(email: string, firstName: string, code: string): Promise<void> {
    const { transporter, from, corpName } = await this.getTransporterAndFrom();

    const htmlContent = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Código de Verificación</title>
      <style>
        body {
          font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background-color: #f4f6f9;
          margin: 0;
          padding: 0;
          -webkit-font-smoothing: antialiased;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background-color: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          overflow: hidden;
          border: 1px solid #eef2f5;
        }
        .header {
          background: linear-gradient(135deg, #6200ea 0%, #7c4dff 100%);
          padding: 30px 20px;
          text-align: center;
          color: #ffffff;
        }
        .header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
          letter-spacing: 0.5px;
        }
        .content {
          padding: 40px 30px;
          color: #333333;
          line-height: 1.6;
          text-align: center;
        }
        .greeting {
          font-size: 18px;
          font-weight: 600;
          color: #6200ea;
          margin-bottom: 20px;
          text-align: left;
        }
        .text {
          font-size: 15px;
          color: #555555;
          margin-bottom: 30px;
          text-align: left;
        }
        .otp-container {
          background-color: #f3e5f5;
          border: 2px dashed #7c4dff;
          border-radius: 10px;
          padding: 20px;
          margin: 30px auto;
          max-width: 250px;
        }
        .otp-code {
          font-size: 36px;
          font-weight: 800;
          color: #6200ea;
          margin: 0;
          letter-spacing: 4px;
        }
        .warning-card {
          background-color: #fff3e0;
          border-left: 4px solid #ffb74d;
          padding: 15px;
          border-radius: 6px;
          margin-top: 30px;
          text-align: left;
        }
        .warning-text {
          font-size: 13px;
          color: #e65100;
          margin: 0;
        }
        .divider {
          border: 0;
          border-top: 1px solid #eef2f5;
          margin: 30px 0;
        }
        .footer {
          background-color: #f8fafc;
          padding: 20px 30px;
          text-align: center;
          font-size: 12px;
          color: #94a3b8;
          border-top: 1px solid #eef2f5;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Código de Seguridad</h1>
        </div>
        <div class="content">
          <div class="greeting">Hola, ${firstName}</div>
          <div class="text">
            Para iniciar sesión en tu cuenta, ingresa el siguiente código de verificación en la pantalla de inicio de sesión:
          </div>
          <div class="otp-container">
            <div class="otp-code">${code}</div>
          </div>
          <div class="warning-card">
            <p class="warning-text">
              <strong>Importante:</strong> Este código es válido por 5 minutos y solo puede ser utilizado una vez. 
              Si no iniciaste sesión, ignora este correo de forma segura y considera cambiar tu contraseña.
            </p>
          </div>
        </div>
        <div class="footer">
          Este es un correo generado automáticamente, por favor no respondas a este mensaje.
          <br>
          © ${new Date().getFullYear()} ${corpName}. Todos los derechos reservados.
        </div>
      </div>
    </body>
    </html>
    `;

    await transporter.sendMail({
      from,
      to: email,
      subject: 'Código de Verificación para Iniciar Sesión',
      html: htmlContent,
    });
  }
}

