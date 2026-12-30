import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const stored = { child: <span>{value}</span> };
  const method = "freeze";
  const custom = { freeze: (input: unknown) => input };
  return <>
    <Client
      freeze={Object.freeze({ child: <span>{value}</span> })}
      seal={Object.seal({ child: <span>{value}</span> })}
      preventExtensions={Object.preventExtensions({ child: <span>{value}</span> })}
      bracket={Object["seal"]({ child: <span>{value}</span> })}
      parenthesized={((Object)["preventExtensions"])(({ child: <span>{value}</span> }))}
      array={Object.freeze([<span>{value}</span>])}
      sealedArray={Object.seal([<span>{value}</span>])}
      fixedArray={Object.preventExtensions([<span>{value}</span>])}
      nested={Object.freeze({ child: Object.seal([{ item: <span>{value}</span> }]) })}
      literalSpread={Object.freeze({ ...{ child: <span>{value}</span> } })}
      attribute={Object.seal({ child: <span title={value} /> })}
      multiple={Object.freeze({ a: <span>{value}</span>, b: <i>{value}</i> })}
      publicValue={Object.freeze({ child: <span>public</span> })}
      callback={Object.seal({ child: () => <span>{value}</span> })}
      methodValue={Object.preventExtensions({ child() { return <span>{value}</span>; } })}
      stored={Object.freeze(stored)}
      dynamic={Object[method]({ child: <span>{value}</span> })}
      custom={custom.freeze({ child: <span>{value}</span> })}
      ignored={Object.freeze({}, { child: <span>{value}</span> })}
      spread={Object.seal(...[{ child: <span>{value}</span> }])}
      missing={Object.preventExtensions()}
      scalar={Object.freeze("public")}
    />
    <Client {...Object.seal({ child: <span>{value}</span> })} />
    <Client>{Object.preventExtensions([<span>{value}</span>])}</Client>
  </>;
}
