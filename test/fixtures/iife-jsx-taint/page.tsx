import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const flag = Math.random() > 0.5;
  return <>
    <Client
      concise={(() => <span>{value}</span>)()}
      block={(() => { return <span>{value}</span>; })()}
      expression={(function () { return <span>{value}</span>; })()}
      branch={(() => { if (flag) return <span>{value}</span>; return <span>public</span>; })()}
      nested={(() => ({ slot: [<span>{value}</span>] }))()}
      wrapped={((() => <span>{value}</span>)()) as unknown}
      attribute={<section title={(() => <span>{value}</span>)()} />}
      scalar={(() => value)()}
      clean={(() => <span>public</span>)()}
      callback={() => <span>{value}</span>}
      nestedCallback={(() => { const render = () => <span>{value}</span>; return <span>public</span>; })()}
      discarded={(() => { return (<span>{value}</span>, <span>public</span>); })()}
      ignored={(() => { <span>{value}</span>; })()}
      generator={(function* () { return <span>{value}</span>; })()}
      parameterized={((unused: unknown) => <span>{value}</span>)(null)}
      asyncResult={(async () => <span>{value}</span>)()}
    />
    <Client {...(() => ({ slot: <span>{value}</span> }))()} />
    <Client>{(() => <span>{value}</span>)()}</Client>
  </>;
}
