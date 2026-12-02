\# Security Review and Dependency Remediation



\*\*Project:\*\* CertVerify Blockchain  

\*\*Review date:\*\* December 2, 2026  

\*\*Branch:\*\* `feature/sabuj-security-review`



\## 1. Overview



A security review was performed on the root Hardhat project and the React frontend dependencies.



The review identified vulnerable versions of `ws`, `cross-spawn`, and `zod`.



Security overrides were applied to resolve the frontend vulnerabilities and the root `ws` vulnerability without downgrading Viem or Hardhat.



\## 2. Vulnerabilities Found and Fixed



\### Frontend dependencies



| Package | Previous version | Updated version | Result |

|---|---:|---:|---|

| ws | 8.21.0 | 8.23.1 | Fixed |

| cross-spawn | 7.0.6 | 7.1.2 | Fixed |



The following overrides were added to `frontend/package.json`:



\- `ws`: `^8.23.1`

\- `cross-spawn`: `^7.1.0`



\*\*Frontend audit result:\*\*

\- Before remediation: 3 vulnerabilities (2 high, 1 critical).

\- After remediation: 0 vulnerabilities.



\### Root project dependencies



The root project had a vulnerable `ws` dependency used through Viem and Ethers.



An override was added to the root `package.json`:



\- `ws`: `^8.23.1`



The installed dependency tree confirms `ws@8.23.1`.



\*\*Root audit result:\*\*

\- Before remediation: 16 high-severity findings.

\- After remediation: 12 high-severity findings.



The remaining findings are associated with the Zod advisory.



\## 3. Remaining Zod Advisory



The installed version is `zod@3.25.76`.



The affected dependency chain includes:



\- Hardhat 3.22.0

\- @nomicfoundation/hardhat-zod-utils 3.0.9

\- @nomicfoundation/hardhat-keystore 3.1.2

\- @nomicfoundation/hardhat-node-test-runner 3.1.2

\- @nomicfoundation/hardhat-verify 3.1.5



The patched Zod version is 4.6.6 or later.



The current Hardhat dependency tree requests Zod 3 through the `^3.23.8` range.



The suggested `npm audit fix --force` would install Hardhat 2.30.0, which is a breaking downgrade from Hardhat 3.22.0.



\*\*Decision:\*\* The forced upgrade was not performed to avoid breaking the existing Hardhat toolchain. The remaining Zod advisory is documented for future upstream remediation.



\## 4. Dependency Compatibility Verification



The installed dependency versions were checked.



| Package | Verified version |

|---|---:|

| Hardhat | 3.22.0 |

| Viem (root) | 2.58.7 |

| Viem (frontend) | 2.58.8 |

| ws (root) | 8.23.1 |

| ws (frontend) | 8.23.1 |

| cross-spawn (frontend) | 7.1.2 |

| Zod | 3.25.76 |



No Hardhat or Viem major-version downgrade was performed.



\## 5. Test and Build Results



| Check | Result |

|---|---|

| Frontend npm audit | 0 vulnerabilities |

| Root npm audit | 12 remaining high-severity Zod findings |

| Hardhat tests | 24 passed |

| Solidity tests | 3 passed |

| Node.js tests | 21 passed |

| TypeScript check | Passed |

| Frontend production build | Passed |

| ESLint | Passed |

| Git diff check | Passed |



The frontend build produced warnings about a Node.js module being externalized for browser compatibility and a JavaScript bundle exceeding 500 kB. The build completed successfully.



The Hardhat tests also produced a deprecation warning for `hre.network.connect()`. No tests failed

