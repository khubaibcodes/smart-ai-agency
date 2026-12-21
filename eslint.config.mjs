import next from "eslint-config-next/core-web-vitals";
import types from "eslint-config-next/typescript";

const eslintConfig = [...next, ...types, { ignores: [".vercel/**", "api/_upstream/**"] }];
export default eslintConfig;
