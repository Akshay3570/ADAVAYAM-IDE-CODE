/*---------------------------------------------------------------------------------------------
 *  Advayam Home Page
 *--------------------------------------------------------------------------------------------*/

export class AdvayamHome {

    public static getHtml(): string {
        return `
        <!DOCTYPE html>
        <html lang="en">

        <head>
            <meta charset="UTF-8">
            <title>Advayam</title>

            <style>
                body {
                    margin: 0;
                    padding: 0;
                    background: #0b0b0b;
                    color: #f5f5f5;
                    font-family: var(--vscode-font-family);
                }

                .container {
                    max-width: 1200px;
                    margin: auto;
                    padding: 40px;
                }

                .hero {
                    text-align: center;
                    padding: 50px 20px;
                    border: 1px solid #ff8c00;
                    border-radius: 16px;
                    background: #151515;
                }

                .hero h1 {
                    color: #ff8c00;
                    font-size: 56px;
                    margin: 0;
                    letter-spacing: 4px;
                }

                .hero p {
                    font-size: 18px;
                    color: #cccccc;
                    margin-top: 10px;
                }

                .section-title {
                    margin-top: 40px;
                    margin-bottom: 20px;
                    color: #ff8c00;
                    font-size: 24px;
                }

                .boards {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 20px;
                }

                .board-card {
                    background: #151515;
                    border: 1px solid #ff8c00;
                    border-radius: 12px;
                    padding: 20px;
                    text-align: center;
                    cursor: pointer;
                }

                .board-card:hover {
                    background: #202020;
                }

                .board-name {
                    color: #ff8c00;
                    font-size: 18px;
                    font-weight: bold;
                }

                .actions {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 20px;
                }

                .action-card {
                    background: #151515;
                    border: 1px solid #ff8c00;
                    border-radius: 12px;
                    padding: 20px;
                    text-align: center;
                    cursor: pointer;
                }

                .action-card:hover {
                    background: #202020;
                }
            </style>

        </head>

        <body>

            <div class="container">

                <div class="hero">
                    <h1>ADVAYAM</h1>
                    <p>Open Source Embedded Development Platform</p>
                </div>

                <h2 class="section-title">Supported Boards</h2>

                <div class="boards">

                    <div class="board-card">
                        <div class="board-name">ESP32DevKit</div>
                        <div>ESP32 DevKit V1 - Dual-Core WiFi/BT</div>
                    </div>

                    <div class="board-card">
                        <div class="board-name">ESP32 S3 DevKit M1</div>
                        <div>ESP32-S3 DevKit - Dual-Core AI/USB</div>
                    </div>

                    <div class="board-card">
                        <div class="board-name">Arduino Uno</div>
                        <div>Arduino Uno - ATmega328P</div>
                    </div>

                    <div class="board-card">
                        <div class="board-name">Arduino Nano</div>
                        <div>Arduino Nano - ATmega328P</div>
                    </div>

                    <div class="board-card">
                        <div class="board-name">ESP31 MicroPython</div>
                        <div>ESP31 - MicroPython Firmware</div>
                    </div>

                    <div class="board-card">
                        <div class="board-name">Raspberry Pi Pico</div>
                        <div>Raspberry Pi Pico - RP2040</div>
                    </div>

                </div>

                <h2 class="section-title">Quick Actions</h2>

                <div class="actions">

                    <div class="action-card">
                        New Project
                    </div>

                    <div class="action-card">
                        Open Example
                    </div>

                    <div class="action-card">
                        Documentation
                    </div>

                    <div class="action-card">
                        Community
                    </div>

                </div>

            </div>

        </body>

        </html>
        `;
    }
}
