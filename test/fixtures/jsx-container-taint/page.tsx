import "server-only";
import Client from "./Client";

const value = process.env.PRIVATE_VALUE;

export default function Page() {
  return <>
    <Client direct={(<span>{value}</span>)} />
    <Client fragment={<>{value}</>} />
    <Client nested={<><div><span>{value}</span></div></>} />
    <Client attribute={<span title={value} />} />
    <Client spread={<span {...{ title: value }} />} />
    <Client><><span>{value}</span></></Client>
    <Client><span title={value} /></Client>
    <Client clean={<><span title="public">public</span>{/* value */}</>} />
    <Client discarded={<span>{(value, "public")}</span>} />
    <Client ignored={<span>{void value}</span>} />
    <Client><><span>public</span></></Client>
  </>;
}
