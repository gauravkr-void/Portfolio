import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Gaurav Kumar — Software Engineer | THE SYSTEM';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#020306',
          color: '#F5F8FC',
          padding: '64px 72px',
          border: '1px solid #1B212B',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 18,
            letterSpacing: '0.18em',
            color: '#AEB8C6',
          }}
        >
          <span>GAURAV — SYSTEM</span>
          <span style={{ color: '#3D7BFF' }}>01 / CORE</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              fontSize: 108,
              fontWeight: 600,
              letterSpacing: '0.08em',
              lineHeight: 1,
            }}
          >
            GAURAV
          </div>
          <div
            style={{
              fontSize: 28,
              letterSpacing: '0.14em',
              color: '#8FB4FF',
            }}
          >
            SOFTWARE ENGINEER · BUILDING SYSTEMS FOR THE FUTURE
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #1B212B',
            paddingTop: 24,
            fontSize: 18,
            color: '#AEB8C6',
            letterSpacing: '0.1em',
          }}
        >
          <span>B.TECH CSE · NARULA INSTITUTE OF TECHNOLOGY</span>
          <span>KOLKATA, IN</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
