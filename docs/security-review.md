\# Security Review and Dependency Remediation



\*\*Project:\*\* CertVerify Blockchain  

\*\*Review date:\*\* December 2, 2026  

\*\*Branch:\*\* `feature/sabuj-security-review`



\## 1. Overview



A security review was performed on the root Hardhat project and React frontend dependencies.



The review identified vulnerable dependency versions involving `ws`, `cross-spawn`, and `zod`.



Security overrides were applied to remediate the `ws` and `cross-spawn` findings without downgrading Hardhat or Viem.



The latest `feature/torjoy-final-integration` branch was merged into this security branch before the final production dependency audits.



\## 2. Vulnerabilities Found and Fixed



\### Frontend dependencies



| Package | Previous version | Updated version | Result |

|---|---:|---:|---|

| ws | 8.21.0 | 8.23.1 | Fixed |

| cross-spawn | 7.0.6 | 7.1.2 | Fixed |



The following overrides were added to `frontend/package.json`:



\- `ws`: `^8.23.1`

\- `cross-spawn`: `^7.1.0`



\*\*Frontend full audit result:\*\*

\- Before remediation: 3 vulnerabilities (2 high, 1 critical).

\- After remediation: 0 vulnerabilities.



\### Root project dependencies



An override was added to the root `package.json`:



\- `ws`: `^8.23.1`



The installed dependency tree confirms `ws@8.23.1`.



\*\*Root full audit result:\*\*

\- Before remediation: 16 high-severity findings.

\- After remediation: 12 high-severity findings associated with the Zod advisory.



\## 3. Remaining Zod Advisory and Risk Assessment



\*\*Advisory:\*\* \[GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)



\*\*CVE:\*\* \[CVE-2023-54404](https://nvd.nist.gov/vuln/detail/CVE-2023-54404)



The advisory identifies Zod versions below `4.6.6` as affected. The issue concerns uncontrolled resource consumption when validating oversized collections, potentially causing excessive memory use.



\### Root project



The root dependency tree contains:



\- `zod@3.25.76`



The dependency is required by the existing Hardhat 3 development tooling.



Production dependency verification:



```cmd

npm audit --omit=dev

```



Result:



```text

found 0 vulnerabilities

```



Additional verification:



```cmd

npm ls zod --omit=dev

```



Result:



```text

(empty)

```



This confirms that Zod is not present in the root production dependency tree. The remaining root Zod findings are associated with development dependencies rather than the production dependency installation.



\### Frontend project



The frontend production dependency tree contains:



```text

viem@2.58.8

&#x20; abitype@1.2.3

&#x20;   zod@4.6.7

```



Version `4.6.7` is above the advisory's patched version threshold of `4.6.6`.



Frontend production audit:



```cmd

npm --prefix frontend audit --omit=dev

```



Result:



```text

found 0 vulnerabilities

```



Therefore, the frontend production dependency tree does not contain a Zod version affected by this advisory.



\### Remediation decision



The root project uses Hardhat 3.22.0 and its development tooling requires Zod 3.



A forced dependency change could downgrade Hardhat to version 2.30.0 and introduce breaking compatibility issues.



\*\*Decision:\*\* No forced downgrade of Hardhat or Viem was performed. The remaining Zod advisory is documented as a development-tooling risk. It should be revisited when compatible upstream dependency updates become available.



\## 4. Dependency Compatibility Verification



| Package | Verified version |

|---|---:|

| Hardhat | 3.22.0 |

| Viem (root) | 2.58.7 |

| Viem (frontend) | 2.58.8 |

| ws (root) | 8.23.1 |

| ws (frontend) | 8.23.1 |

| cross-spawn (frontend) | 7.1.2 |

| Zod (root) | 3.25.76 |

| Zod (frontend production) | 4.6.7 |



No Hardhat or Viem major-version downgrade was performed.



\## 5. Production Security Audit Results



| Check | Result |

|---|---|

| Root `npm audit --omit=dev` | 0 vulnerabilities |

| Frontend `npm audit --omit=dev` | 0 vulnerabilities |

| Root `npm ls zod --omit=dev` | Empty |

| Frontend production Zod version | 4.6.7 |



The production dependency audits confirm zero reported vulnerabilities in both projects.



\## 6. Automated Tests and Build Results



Previous verification results:



| Check | Result |

|---|---|

| Frontend full npm audit | 0 vulnerabilities |

| Root full npm audit | 12 remaining Zod-related findings |

| Hardhat tests | 24 passed |

| Solidity tests | 3 passed |

| Node.js tests | 21 passed |

| TypeScript check | Passed |

| Frontend production build | Passed |

| ESLint | Passed |

| Git diff check | Passed |



The frontend build produced warnings about a Node.js module being externalized for browser compatibility and a JavaScript bundle exceeding 500 kB. The build completed successfully.



The Hardhat tests also produced a deprecation warning for `hre.network.connect()`. No tests failed.



\*\*Final verification after merging the latest integration branch is pending.\*\* The test and build checks must be run again before final approval.



\## 7. Conclusion



The frontend and root production dependency audits both report zero vulnerabilities.



The remaining root Zod findings are limited to the development dependency tree based on the production audit and dependency-tree checks.



The security changes preserve the existing Hardhat 3 and Viem versions and avoid a forced breaking downgrade.



The remaining development-tooling advisory is documented for future remediation when compatible upstream updates become available.

