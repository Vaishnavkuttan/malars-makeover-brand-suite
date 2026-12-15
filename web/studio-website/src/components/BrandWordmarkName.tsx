import React from 'react';

/**
 * Renders "Malar’s" with two delicate 5-petal blossoms perched over the first "A",
 * matching the owner's brand wordmark customization.
 */
export function BrandWordmarkName() {
  return (
    <>
      M
      <span className="brand-a-floral">
        a
        <svg
          className="brand-a-floral__flowers"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          {/* Upper-left blossom at the apex of A */}
          <g transform="translate(9.4 7.2) rotate(-18)">
            <path
              d="M0,-1.4 C-1.7,-4.6 -4.6,-4.2 -3.3,-1.2 C-6.2,-0.8 -5.8,2.2 -2.6,1.8 C-3.2,4.8 -0.2,5.6 0.6,2.6 C2.8,5.0 5.4,3.2 3.2,0.8 C5.8,-0.8 4.2,-3.8 1.4,-1.8 C1.8,-4.8 -0.8,-5.0 0,-1.4 Z"
              className="brand-a-floral__petal"
            />
            <circle cx="0" cy="0.2" r="1.15" className="brand-a-floral__center" />
          </g>
          {/* Lower-right blossom nestled along the right stroke of A */}
          <g transform="translate(15.6 13.6) rotate(14) scale(0.84)">
            <path
              d="M0,-1.4 C-1.7,-4.6 -4.6,-4.2 -3.3,-1.2 C-6.2,-0.8 -5.8,2.2 -2.6,1.8 C-3.2,4.8 -0.2,5.6 0.6,2.6 C2.8,5.0 5.4,3.2 3.2,0.8 C5.8,-0.8 4.2,-3.8 1.4,-1.8 C1.8,-4.8 -0.8,-5.0 0,-1.4 Z"
              className="brand-a-floral__petal"
            />
            <circle cx="0" cy="0.2" r="1.15" className="brand-a-floral__center" />
          </g>
        </svg>
      </span>
      lar’s
    </>
  );
}
