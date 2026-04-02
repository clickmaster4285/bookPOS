// Loading.js
import React from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const Loading = () => {
   return (
      <div style={{
         display: 'flex',
         justifyContent: 'center',
         alignItems: 'center',
         height: '100vh', // full screen
         backgroundColor: '#f9f9f9' // optional
      }}>
         <DotLottieReact
            src="https://lottie.host/67310db8-d157-416a-8340-0b0f7973a5ea/uSc4F8lZts.lottie"
            loop
            autoplay
            style={{ width: 200, height: 200 }} // size of loader
         />
      </div>
   );
};

export default Loading;